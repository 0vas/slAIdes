import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { once } from 'node:events'
import { get } from 'node:http'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createHash } from 'node:crypto'
import { staticDeckMeta, buildStaticDeck, serveStaticDeck } from './static-decks.mjs'

test('F13 retains every byte of the supplied HTML outside its added closing link', () => {
  const source = readFileSync(new URL('../decks/abstraccion-o-friccion-f13/index.html', import.meta.url), 'utf8')
  const original = source.replace(/<!-- deck-invite:start --><a class="deck-invite" [^>]*>[\s\S]*?<\/a><!-- deck-invite:end -->/, '')
  assert.notEqual(original, source)
  assert.equal(createHash('sha256').update(original).digest('hex'), '5389906f33215038a0769202f05871f39b49cf810503e9cdbf306f33524977ef')
})

test('publishes standalone HTML and assets byte for byte, without publishing metadata', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'static-deck-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const source = join(root, 'source')
  const output = join(root, 'output')
  mkdirSync(join(source, 'public', 'media'), { recursive: true })
  const html = Buffer.from('<!doctype html>\r\n<title>Abstracción</title><script>location.hash="#1"</script>\r\n')
  writeFileSync(join(source, 'index.html'), html)
  writeFileSync(join(source, 'public', 'media', 'icon.svg'), '<svg/>')
  writeFileSync(join(source, 'deck.json'), JSON.stringify({ title: 'Abstracción', description: 'F13 2026' }))
  buildStaticDeck(source, output)
  assert.deepEqual(readFileSync(join(output, 'index.html')), html)
  assert.equal(readFileSync(join(output, 'media', 'icon.svg'), 'utf8'), '<svg/>')
  assert.throws(() => readFileSync(join(output, 'deck.json')), { code: 'ENOENT' })
  assert.deepEqual(staticDeckMeta(source), { title: 'Abstracción', description: 'F13 2026' })
})

test('requires explicit gallery metadata for a standalone deck', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'static-deck-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  writeFileSync(join(root, 'deck.json'), JSON.stringify({ title: 'Incomplete' }))
  assert.throws(() => staticDeckMeta(root), /title and description/)
})

test('static preview only serves local hostnames on the listening port', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'static-preview-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  writeFileSync(join(root, 'index.html'), 'preview')
  const server = serveStaticDeck(root, 0)
  t.after(() => server.close())
  await once(server, 'listening')
  const { port } = server.address()
  function status(...hosts) {
    const headers = hosts.flatMap(value => ['Host', value])
    return new Promise((resolve, reject) => {
      get({ hostname: '127.0.0.1', port, headers }, response => {
        response.resume()
        resolve(response.statusCode)
      }).on('error', reject)
    })
  }
  assert.equal(await status(`127.0.0.1:${port}`), 200)
  assert.equal(await status(`localhost:${port}`), 200)
  assert.equal(await status(`localhost.example.org:${port}`), 403)
  assert.equal(await status(`127.0.0.1:${port - 1}`), 403)
  assert.equal(await status(`localhost:${port}`, 'example.org'), 403)
})
