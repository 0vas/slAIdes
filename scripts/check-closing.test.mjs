import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { deckCopy } from './gallery-locales.mjs'
import { checkClosing } from './check-closing.mjs'

const repo = 'https://github.com/0vas/slAIdes'
const invitation = (body) =>
  `<a class="deck-invite" href="${repo}" target="_blank" rel="noopener noreferrer">${body} <span>github.com/0vas/slAIdes</span></a>`
const es = invitation('Crea tu propio deck con este repositorio. Si te sirve, regálale una estrella en GitHub.')
const en = invitation('Use this repository to build your own deck. If it helps, give it a star on GitHub.')
const slidev = (content) => `# Cover\n\n---\ntransition: fade\n---\n\n# Preguntas\n\n${content}\n`
const html = (content) => `<section class="scene">Hello</section><section class="scene">${content}</section>`

test('the real scaffold and the published examples have usable endings', () => {
  const template = readFileSync(new URL('../decks/_template/slides.md', import.meta.url), 'utf8')
  checkClosing(template, 'md')
  const guide = readFileSync(new URL('../docs/slide-guidelines.md', import.meta.url), 'utf8')
  const examples = [...guide.matchAll(/<a class="deck-invite"[^>]*>[\s\S]*?<\/a>/g)]
  assert.equal(examples.length, 2)
  for (const [snippet] of examples) {
    checkClosing(slidev(snippet), 'md')
    checkClosing(html(snippet), 'html')
  }
})

test('both languages work for Slidev and standalone HTML', () => {
  for (const link of [es, en]) {
    checkClosing(slidev(link + '\n\n<!-- speaker notes -->'), 'md')
    checkClosing(html(link) + '<section class="speaker">notes</section>', 'html')
  }
})

test('earlier slides, notes, code samples and hidden content do not count', () => {
  for (const body of [es + '\n\n---\n\n# References', '<!-- ' + es + ' -->',
    '```html\n' + en + '\n```', '<div v-click>' + es + '</div>']) {
    assert.throws(() => checkClosing(slidev(body), 'md'), /final slide/)
  }
  for (const body of ['<aside class="notes">' + en + '</aside>', '<div hidden>' + es + '</div>',
    '<script>' + es + '</script>', en + '</section><section class="scene">Appendix']) {
    assert.throws(() => checkClosing(html(body), 'html'), /final slide/)
  }
})

test('checks both requests, a readable URL, the destination and duplicates', () => {
  assert.throws(() => checkClosing(html(invitation('Give this repo a star.')), 'html'), /create/i)
  assert.throws(() => checkClosing(slidev(invitation('Crea tu propio deck con este repositorio.')), 'md'), /star/i)
  assert.throws(() => checkClosing(html(en.replace('https://github.com','https://example.org')), 'html'), /href/)
  assert.throws(() => checkClosing(html(es.replace('<span>github.com/0vas/slAIdes</span>','')), 'html'), /visible URL/)
  assert.throws(() => checkClosing(slidev(es+es), 'md'), /exactly one/)
})

test('generic references to decks or stars are not invitations', () => {
  assert.throws(() => checkClosing(html(invitation('Create a report about decks in this repo. Give it a star.')), 'html'), /create/i)
  assert.throws(() => checkClosing(slidev(invitation('Crea tu propio deck con este repo. El proyecto tiene una estrella.')), 'md'), /star/i)
  assert.throws(() => checkClosing(html(es.replace('github.com/0vas/slAIdes</span>', 'github.com/0vas/slAIdes-other</span>')), 'html'), /visible URL/)
})

test('hidden parts of a link cannot supply the missing request', () => {
  const hidden = invitation('Build your own deck with this repo. <span v-click>Give it a star.</span>')
  assert.throws(() => checkClosing(slidev(hidden), 'md'), /star/i)
})

for (const [slug, { language }] of Object.entries(deckCopy)) {
  test(slug + ' ends with a repository invitation in ' + language, () => {
    const folder = new URL('../decks/' + slug + '/', import.meta.url)
    const md = new URL('slides.md', folder)
    const kind = existsSync(md) ? 'md' : 'html'
    const source = readFileSync(kind === 'md' ? md : new URL('index.html', folder), 'utf8')
    const text = checkClosing(source, kind)
    assert.match(text, language === 'es' ? /\bestrella\b/i : /\bstar\b/i)
  })
}
