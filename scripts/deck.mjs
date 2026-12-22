import { cpSync, mkdirSync, readdirSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

import { githubOwner, loadOwner } from './gallery-owner.mjs'
import { renderGallery } from './gallery.mjs'
import { deckBasePath } from './deployment-paths.mjs'
import { buildStaticDeck, serveStaticDeck, staticDeckMeta } from './static-decks.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const decksDir = join(root, 'decks')
const repoName = basename(root)
const sharedFavicon = join(root, 'shared', 'public', 'favicon.svg')

const command = process.argv[2] || 'list'
const deck = process.argv[3]

function decks() {
  return readdirSync(decksDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => !name.startsWith('_'))
    .sort()
}

function deckSlides(slug) {
  return join(decksDir, slug, 'slides.md')
}

function isStaticDeck(slug) {
  return existsSync(join(decksDir, slug, 'index.html')) && !existsSync(deckSlides(slug))
}

function hasDeckEntry(slug) {
  return existsSync(deckSlides(slug)) || isStaticDeck(slug)
}

function usage() {
  console.log(`Usage:
  npm run list
  npm run dev -- <deck>
  npm run build -- <deck>
  npm run build:all
  npm run export:pdf -- <deck>
  npm run export:pptx -- <deck>`)
}

function editDistance(a, b) {
  const previous = Array.from({ length: b.length + 1 }, (_, index) => index)
  const current = Array.from({ length: b.length + 1 }, () => 0)

  for (let i = 1; i <= a.length; i += 1) {
    current[0] = i

    for (let j = 1; j <= b.length; j += 1) {
      const substitutionCost = a[i - 1] === b[j - 1] ? 0 : 1
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + substitutionCost
      )
    }

    previous.splice(0, previous.length, ...current)
  }

  return previous[b.length]
}

function closestDeck(slug, availableDecks) {
  const candidates = availableDecks
    .map((name) => ({ name, distance: editDistance(slug, name) }))
    .sort((a, b) => a.distance - b.distance || a.name.localeCompare(b.name))

  const [best, second] = candidates
  const threshold = Math.max(2, Math.floor(slug.length * 0.18))

  if (!best || best.distance > threshold) {
    return undefined
  }

  if (second && second.distance === best.distance) {
    return undefined
  }

  return best.name
}

function resolveDeckSlug(slug) {
  if (!slug) {
    usage()
    process.exit(1)
  }

  const availableDecks = decks()

  if (availableDecks.includes(slug) && hasDeckEntry(slug)) {
    return slug
  }

  const match = closestDeck(slug, availableDecks)

  if (match && hasDeckEntry(match)) {
    console.log(`Deck not found: ${slug}. Using closest match: ${match}`)
    return match
  }

  console.error(`Deck not found: ${slug}`)
  console.error(`Available decks: ${availableDecks.join(', ') || '(none)'}`)
  process.exit(1)
}

function run(args) {
  const result = spawnSync('npx', ['slidev', ...args], {
    cwd: root,
    stdio: 'inherit',
    shell: process.platform === 'win32'
  })

  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}

function portPids(port) {
  if (process.platform === 'win32') {
    return []
  }

  const result = spawnSync('lsof', ['-ti', `tcp:${port}`, '-sTCP:LISTEN'], {
    cwd: root,
    encoding: 'utf8'
  })

  if (result.status !== 0 && !result.stdout) {
    return []
  }

  return result.stdout
    .split('\n')
    .map((pid) => pid.trim())
    .filter(Boolean)
    .filter((pid) => pid !== String(process.pid))
}

function waitForPort(port) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (portPids(port).length === 0) {
      return true
    }

    spawnSync('sleep', ['0.1'])
  }

  return false
}

function freePort(port) {
  const pids = portPids(port)

  if (pids.length === 0) {
    return
  }

  console.log(`Port ${port} is already in use. Stopping process(es): ${pids.join(', ')}`)

  for (const pid of pids) {
    try {
      process.kill(Number(pid), 'SIGTERM')
    } catch {
      // Process may have already exited.
    }
  }

  if (waitForPort(port)) {
    return
  }

  for (const pid of portPids(port)) {
    try {
      process.kill(Number(pid), 'SIGKILL')
    } catch {
      // Process may have already exited.
    }
  }

  if (!waitForPort(port)) {
    console.error(`Could not free port ${port}`)
    process.exit(1)
  }
}

function basePath(slug) {
  return deckBasePath({
    slug,
    repoName,
    basePath: process.env.BASE_PATH,
    siteBasePath: process.env.SITE_BASE_PATH
  })
}

function installFavicon(outputDir, href, source = sharedFavicon) {
  const indexPath = join(outputDir, 'index.html')
  const mime = source.endsWith('.png') ? 'image/png' : 'image/svg+xml'
  const faviconLink = `<link rel="icon" type="${mime}" href="${href}">`
  const html = readFileSync(indexPath, 'utf8')
  const existingFavicon = /<link\s+rel=["']icon["'][^>]*>/i

  const updatedHtml = existingFavicon.test(html)
    ? html.replace(existingFavicon, faviconLink)
    : html.replace('</head>', `    ${faviconLink}\n  </head>`)

  writeFileSync(indexPath, updatedHtml)
  cpSync(source, join(outputDir, source.endsWith('.png') ? 'favicon.png' : 'favicon.svg'))
}

function build(requestedSlug) {
  const slug = resolveDeckSlug(requestedSlug)
  const tempOut = join(decksDir, slug, '.slidev-dist')
  const finalOut = join(root, 'dist', slug)

  rmSync(tempOut, { recursive: true, force: true })
  rmSync(finalOut, { recursive: true, force: true })

  if (isStaticDeck(slug)) {
    buildStaticDeck(join(decksDir, slug), finalOut)
    return slug
  }

  run([
    'build',
    deckSlides(slug),
    '--out',
    tempOut,
    '--base',
    basePath(slug)
  ])

  const customFavicon = join(decksDir, slug, 'public', 'favicon.png')
  const faviconSource = existsSync(customFavicon) ? customFavicon : sharedFavicon
  installFavicon(tempOut, `${basePath(slug)}${existsSync(customFavicon) ? 'favicon.png' : 'favicon.svg'}`, faviconSource)

  mkdirSync(join(root, 'dist'), { recursive: true })
  cpSync(tempOut, finalOut, { recursive: true })
  rmSync(tempOut, { recursive: true, force: true })

  return slug
}

function plainText(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
}

function frontmatterValue(frontmatter, key) {
  const lines = frontmatter.split('\n')

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    const inlineMatch = line.match(new RegExp(`^${key}:\\s*(.*)$`))

    if (!inlineMatch) continue

    const inlineValue = inlineMatch[1].trim()

    if (inlineValue === '|') {
      const block = []

      for (let offset = index + 1; offset < lines.length; offset += 1) {
        const blockLine = lines[offset]
        if (!/^\s+/.test(blockLine)) break
        block.push(blockLine.trim())
      }

      return block.join(' ')
    }

    return inlineValue.replace(/^["']|["']$/g, '')
  }

  return ''
}

function deckMeta(slug) {
  if (isStaticDeck(slug)) {
    const meta = staticDeckMeta(join(decksDir, slug))
    return { slug, title: plainText(meta.title), description: plainText(meta.description), format: 'HTML', topic: meta.topic, preview: meta.preview }
  }
  const markdown = readFileSync(deckSlides(slug), 'utf8')
  const match = markdown.match(/^---\n([\s\S]*?)\n---/)
  const frontmatter = match?.[1] ?? ''
  const title = frontmatterValue(frontmatter, 'title') || slug
  const description = frontmatterValue(frontmatter, 'info') || 'Presentacion Slidev disponible en este workspace.'

  return {
    slug,
    title: plainText(title),
    format: 'Slidev',
    topic: frontmatterValue(frontmatter, 'topic'),
    description: plainText(description)
  }
}

async function writeIndex(slugs) {
  const output = join(root, 'dist')
  mkdirSync(output, { recursive: true })
  cpSync(join(root, 'shelf'), join(output, '_shelf'), { recursive: true })
  cpSync(join(root, 'shelf/logo.svg'), join(output, 'favicon.svg'))
  const entries = slugs.map((slug) => {
    const meta = deckMeta(slug)
    const directory = join(root, 'previews', slug)
    if (existsSync(join(directory, '1.jpg'))) {
      cpSync(directory, join(output, '_shelf', 'previews', slug), { recursive: true })
      meta.previews = [1, 2, 3].filter(n => existsSync(join(directory, n + '.jpg')))
        .map(n => `./_shelf/previews/${slug}/${n}.jpg`)
    } else if (meta.preview && existsSync(join(output, slug, meta.preview))) {
      meta.previews = [`./${slug}/${meta.preview}`]
    }
    return meta
  })
  const remote = spawnSync('git', ['remote', 'get-url', 'origin'], { cwd: root, encoding: 'utf8' })
  const owner = await loadOwner(githubOwner(process.env.GITHUB_REPOSITORY_OWNER, remote.stdout?.trim()))
  if (owner?.avatar) writeFileSync(join(output, '_shelf', owner.avatar.file), owner.avatar.bytes)
  writeFileSync(join(output, 'index.html'), renderGallery(entries, owner))
}

switch (command) {
  case 'list': {
    console.log(decks().join('\n'))
    break
  }
  case 'dev': {
    const port = process.env.PORT ?? '4100'
    const slug = resolveDeckSlug(deck)
    freePort(port)
    if (isStaticDeck(slug)) {
      const output = join(decksDir, slug, '.slidev-dist')
      buildStaticDeck(join(decksDir, slug), output)
      serveStaticDeck(output, Number(port))
      break
    }
    run([deckSlides(slug), '--port', port])
    break
  }
  case 'build': {
    const slug = build(deck)
    await writeIndex([slug])
    break
  }
  case 'build-all': {
    const slugs = decks().filter((slug) => hasDeckEntry(slug))
    const skipped = decks().filter((slug) => !hasDeckEntry(slug))
    if (skipped.length) {
      console.warn(`Skipping incomplete deck folders: ${skipped.join(', ')}`)
    }
    for (const slug of slugs) {
      build(slug)
    }
    await writeIndex(slugs)
    break
  }
  case 'export-pdf': {
    const slug = resolveDeckSlug(deck)
    if (isStaticDeck(slug)) throw new Error('Slidev PDF export requires slides.md; open this HTML deck in a browser.')
    run(['export', deckSlides(slug), '--format', 'pdf', '--output', `${slug}.pdf`])
    break
  }
  case 'export-pptx': {
    const slug = resolveDeckSlug(deck)
    if (isStaticDeck(slug)) throw new Error('Slidev PPTX export requires slides.md; open this HTML deck in a browser.')
    console.warn('Note: PPTX export creates static slide snapshots. Native PowerPoint click animations are not preserved.')
    run(['export', deckSlides(slug), '--format', 'pptx', '--output', `${slug}.pptx`])
    break
  }
  default: {
    usage()
    process.exit(1)
  }
}
