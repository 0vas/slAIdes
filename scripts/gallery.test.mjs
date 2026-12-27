import test from 'node:test'
import assert from 'node:assert/strict'
import { renderGallery } from './gallery.mjs'

test('a single-deck deployment has one direct link and a usable default sleeve', () => {
  const html = renderGallery([{ slug: 'new-talk', title: 'A & B', description: '<script>unsafe()</script>' }])
  assert.equal(html.match(/class="entry"/g).length, 1)
  assert.match(html, /href="\.\/new-talk\/"/)
  assert.match(html, /A &amp; B/)
  assert.match(html, /&lt;script&gt;/)
  assert.doesNotMatch(html, /<script>unsafe|undefined|<iframe/)
  assert.match(html, /https:\/\/github.com\/0vas\/slAIdes"/)
})

test('publishes both deck types under a relative base without running them', () => {
  const html = renderGallery([
    { slug: 'intro-devops-es', title: 'Introducción', description: 'Intro', format: 'Slidev' },
    { slug: 'demo', title: 'Demo', description: 'Other', format: 'HTML' },
  ])
  assert.match(html, /href="\.\/intro-devops-es\/"/)
  assert.match(html, /href="\.\/demo\/"/)
  assert.match(html, /data-format="Slidev"/)
  assert.match(html, /data-format="HTML"/)
})

test('the shelf names technology covers and points at actual local slide previews', () => {
  const html = renderGallery([
    {
      slug: 'github-enterprise-platform',
      title: 'GitHub',
      description: 'Intro',
      format: 'Slidev',
      previews: ['preview/1.jpg', 'preview/2.jpg'],
    },
    { slug: 'example', title: 'Other', description: 'Demo', format: 'HTML', previews: ['media/cover.png'] },
  ])
  assert.match(html, /data-logo="github"/)
  assert.match(html, /data-previews="preview\/1.jpg preview\/2.jpg"/)
  assert.match(html, /data-previews="media\/cover.png"/)
  assert.match(html, /id="preview"/)
})

test('the catalog renders a card and filter options from the deployed metadata', () => {
  const html = renderGallery([
    {
      slug: 'intro-devops-es',
      title: 'DevOps',
      description: 'Example',
      format: 'Slidev',
      previews: ['./cover.jpg'],
    },
    { slug: 'test', title: 'New', description: 'Other', format: 'HTML', topic: 'Datos & IA' },
  ])
  assert.match(html, /data-topic="DevOps"/)
  assert.doesNotMatch(html, /<select|<option/)
  assert.match(html, /type="radio" name="tema" value="Datos &amp; IA"/)
  assert.match(html, /type="radio" name="formato" value="Slidev"/)
  assert.equal(html.match(/type="radio" name="(?:tema|formato)" value="" checked/g).length, 2)
  assert.match(html, /<img [^>]*src=".\/cover.jpg"/)
  assert.match(html, /id="cards"/)
  assert.doesNotMatch(html, /href="\.\/devex-metricas-era-ia\//)
})

test('project demo and examples work with partial deployments and direct source links', () => {
  const html = renderGallery([{ slug: 'intro-devops-es', title: 'DevOps', previews: ['./demo.jpg'] }])
  assert.match(html, /id="demo-title"/)
  assert.match(html, /id="demo-output"/)
  assert.match(html, /class="example" href=".\/intro-devops-es\/"/)
  assert.match(
    html,
    /class="example" href="https:\/\/github.com\/0vas\/slAIdes\/tree\/main\/decks\/devex-metricas-era-ia"/,
  )
  assert.doesNotMatch(html, /project.jpg|undefined/)
})

test('the library presents published decks with a direct link and the burgundy cover', () => {
  const html = renderGallery([{ slug: 'demo', title: 'Demo' }])
  assert.match(html, /Organiza tus decks/)
  assert.match(html, /id="copy-link"/)
  assert.match(html, /aria-pressed="true" data-tone="wine"/)
  assert.doesNotMatch(html, /mis charlas/i)
})

test('the library offers a bilingual GitHub invitation and English metadata without changing deck URLs', () => {
  const html = renderGallery([
    { slug: 'devex-metricas-era-ia', title: 'DevEx en la era de la IA', description: 'Prueba' },
  ])
  assert.match(html, /id="language"/)
  const header = html.split('</header>')[0]
  assert.ok(header.includes('href="https://github.com/0vas/slAIdes#:~:text=Star"'))
  assert.match(header, /data-en="Star on GitHub">Dale una estrella en GitHub</)
  assert.match(html, /data-en="DevEx in the Age of AI"/)
  assert.match(html, /href="\.\/devex-metricas-era-ia\/"/)
  assert.match(html, /data-topic="IA"/)
})

test('motion control sits beside the VHS arrows and outside the header', () => {
  const html = renderGallery([{ slug: 'demo', title: 'Demo' }])
  const header = html.match(/<header>[\s\S]*?<\/header>/)[0]
  assert.doesNotMatch(header, /id="motion"/)
  const controls = html.match(/<div class="shelf-actions">[\s\S]*?id="prev"/)?.[0] ?? ''
  const button = controls.match(/<button id="motion"[\s\S]*?<\/button>/)?.[0] ?? ''
  assert.match(button, /aria-pressed="false"/)
  assert.match(button, /Reducir movimiento/)
  assert.match(button, /Reduce motion/)
  assert.match(button, /hidden/)
})

test('the bilingual fork guide is reachable from the library and covers publication', () => {
  const html = renderGallery([{ slug: 'demo', title: 'Demo' }])
  assert.ok(html.includes('href="#guia" data-en="Fork and publish"'))
  const guide = html.match(/<section id="guia"[\s\S]*?<\/section>/)?.[0]
  assert.ok(guide)
  assert.match(guide, /href="https:\/\/github.com\/0vas\/slAIdes\/fork"/)
  assert.doesNotMatch(guide, /<details|<summary/)
  assert.equal(guide.match(/<li>/g)?.length, 4)
  assert.equal(guide.match(/class="fork-scene"/g)?.length, 4)
  assert.match(guide, /GitHub Actions/)
  assert.match(guide, /Deploy Slides/)
  assert.match(guide, /mkdir -p decks\/mi-deck/)
  assert.doesNotMatch(guide, /decks\/_template/)
  assert.match(guide, /make check DECK=mi-deck/)
})

test('the AI walkthrough ships editable bilingual prompts that follow the repository contract', () => {
  const html = renderGallery([{ slug: 'demo', title: 'Demo' }])
  assert.match(html, /href="#agentes"/)
  assert.match(html, /id="sample-player"/)
  assert.equal(html.match(/class="star copy-prompt"/g)?.length, 3)
  assert.match(html, /class="guide-steps agent-notes"/)
  const prompts = [...html.matchAll(/<textarea data-prompt="(\w+)" lang="(es|en)"[^>]*>([\s\S]*?)<\/textarea>/g)]
  assert.equal(prompts.length, 10)
  for (const lang of ['es', 'en']) {
    const texts = Object.fromEntries(prompts.filter(([, , l]) => l === lang).map(([, key, , text]) => [key, text]))
    assert.match(texts.prepare, /AGENTS\.md/)
    assert.match(texts.prepare, /\.agents\/skills\//)
    for (const key of ['talk', 'workshop', 'proposal']) {
      const prompt = texts[key]
      for (const term of ['AGENTS.md', 'slide-spec-triage', 'slide-deck-generator', 'deck.brief.md', 'slide-visual-qa', 'github.com/0vas/slAIdes']) {
        assert.ok(prompt.includes(term), key + ' needs ' + term)
      }
      assert.doesNotMatch(prompt, /decks\/_template/)
      assert.match(prompt, lang === 'es' ? /sin componentes reutilizables/ : /without reusable components/)
      assert.match(prompt, lang === 'es' ? /estrella/ : /star/)
    }
    for (const term of ['make check DECK=', 'npm run check:closing --', '1440×900']) {
      assert.ok(texts.review.includes(term))
    }
  }
})

test('slAIdes connects the shelf, the library and the bilingual agent walkthrough', () => {
  const html = renderGallery([{ slug: 'demo', title: 'Demo', description: 'Demo' }])
  assert.ok(html.includes('slAIdes — Deck library'))
  assert.ok(html.includes('slAIdes — Biblioteca de presentaciones'))
  assert.equal(html.match(/<b class="wordmark">sl<i>AI<\/i>des<\/b>/g)?.length, 4)
  assert.match(html, /id="crear"[\s\S]*?href="#agentes"/)
  assert.match(html, /href="#crear" data-en="Create with AI"/)
  assert.match(html, /id="open-library" href="#catalogo"/)
})

test('primary navigation separates decks from the guide and its deep links', () => {
  const html = renderGallery([{ slug: 'demo', title: 'Demo' }])
  const nav = html.match(/<nav id="nav"[^>]*>([\s\S]*?)<\/nav>/)[1]
  assert.deepEqual([...nav.matchAll(/href="(#[^"]+)"/g)].map(m => m[1]), ['#catalogo', '#guide'])
  const [home, guide] = html.split('<div id="guide">')
  assert.ok(home.includes('id="cards"'))
  assert.ok(!home.includes('id="crear"'))
  for (const section of ['crear', 'proyecto', 'casos', 'guia', 'agentes']) {
    assert.ok(guide.includes('id="' + section + '"'))
  }
})
