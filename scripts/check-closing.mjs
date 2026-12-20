import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseSync } from '@slidev/parser'
import { DomUtils, parseDocument } from 'htmlparser2'

const address = 'github.com/0vas/slAIdes'
const hasClass = (node, name) => node.attribs.class?.split(/\s+/).includes(name)

function isSlide(node) {
  return 'data-slide' in node.attribs || (node.name === 'section' &&
    (hasClass(node, 'scene') || hasClass(node, 'slide') || 'data-title' in node.attribs))
}

function finalSlide(source, kind) {
  if (kind === 'html') {
    return DomUtils.findAll(isSlide, parseDocument(source).children).at(-1)
  }
  const last = parseSync(source).slides.findLast(({ frontmatter }) =>
    !frontmatter.disabled && !frontmatter.removed)
  if (!last) return
  const content = last.content.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1\s*$/gm, '')
  return parseDocument(content)
}

// Inactive HTML slides may be hidden until the presentation advances.
// Inspect their children here and check computed visibility in browser QA.
function collectInvitations(node, links) {
  if (node.type === 'text') return node.data
  if (!node.children) return ''
  const attrs = node.attribs
  if (['script', 'style', 'template', 'pre', 'code'].includes(node.name)
    || hasClass(node, 'notes') || 'hidden' in attrs || 'v-click' in attrs || 'v-clicks' in attrs
    || /(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(attrs.style)) return ''
  const text = node.children.map(child => collectInvitations(child, links)).join(' ')
  if (node.name === 'a' && hasClass(node, 'deck-invite')) {
    links.push({ href: attrs.href, text: text.replace(/\s+/g, ' ').trim() })
  }
  return text
}

const createDeck = /\b(crea|crear|construye|arma|create|build|make)\b[^.!?]*\b(tus?|sus?|your) (propios? |propias? |own )?(decks?|presentaci[oó]n|presentaciones|presentations?|slides)\b/i
const requestStar = /\b(reg[aá]la(le|rle)?|dale|da|deja|give|leave|drop)\b[^.!?]*\b(estrella|star)\b|\bstar (it|this|the|our)\b/i

export function checkClosing(source, kind) {
  const last = finalSlide(source, kind)
  const links = []
  for (const child of last?.children ?? []) collectInvitations(child, links)
  if (links.length !== 1) throw Error('Expected exactly one visible a.deck-invite on the final slide.')
  const [{ href, text }] = links
  if (href !== 'https://' + address) throw Error('Set href to https://' + address)
  if (!text.split(' ').includes(address) && !text.split(' ').includes(href)) {
    throw Error('Include the visible URL ' + address)
  }
  if (!createDeck.test(text) || !/\b(repo|repositorio|repository)\b/i.test(text)) {
    throw Error('Invite the audience to create their own deck with this repository.')
  }
  if (!requestStar.test(text)) throw Error('Ask the audience to give the repository a star.')
  return text
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const slug = process.argv[2]
    if (!/^[a-z0-9_-]+$/i.test(slug ?? '')) throw Error('Usage: npm run check:closing -- <slug>')
    const folder = new URL('../decks/' + slug + '/', import.meta.url)
    const md = new URL('slides.md', folder)
    const html = new URL('index.html', folder)
    if (existsSync(md)) checkClosing(readFileSync(md, 'utf8'), 'md')
    else if (existsSync(html)) checkClosing(readFileSync(html, 'utf8'), 'html')
    else throw Error('No slides.md or index.html for ' + slug)
    console.log('Closing invitation verified in ' + slug)
  } catch (error) {
    console.error(error.message, 'See docs/slide-guidelines.md#repository-invitation')
    process.exitCode = 1
  }
}
