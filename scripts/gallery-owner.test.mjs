import assert from 'node:assert/strict'
import test from 'node:test'
import { DomUtils, parseDocument } from 'htmlparser2'
import { githubOwner, loadOwner } from './gallery-owner.mjs'
import { renderGallery } from './gallery.mjs'

test('prefer the Pages owner, including organization forks, over the checkout remote', () => {
  assert.equal(githubOwner('my-team', 'https://github.com/0vas/slAIdes.git'), 'my-team')
  assert.equal(githubOwner('', 'git@github.com:alice/library.git'), 'alice')
  assert.equal(githubOwner('', 'https://github.com/0vas/slAIdes.git'), '0vas')
  assert.equal(githubOwner('', 'https://other.example/alice/library'), null)
  assert.equal(githubOwner('../fake', ''), null)
})

test('the profile uses a local avatar, escapes public names and links only to the owner', async () => {
  const profile = await loadOwner('octocat', async url => {
    if (url === 'https://api.github.com/users/octocat') {
      return Response.json({name: '<Alice & Bob>', avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4'})
    }
    assert.equal(new URL(url).hostname, 'avatars.githubusercontent.com')
    return new Response('image', {headers: {'Content-Type': 'image/jpeg'}})
  })
  assert.ok(profile.avatar)
  const html = renderGallery([{slug:'demo', title:'Demo'}], profile)
  assert.ok(html.includes('href="https://github.com/octocat"'))
  assert.ok(html.includes('&lt;Alice &amp; Bob&gt;'))
  assert.ok(html.includes('@octocat'))
  const owner = DomUtils.findOne(el => el.attribs.class === 'owner', parseDocument(html).children)
  const images = DomUtils.findAll(el => el.name === 'img', owner.children)
  assert.deepEqual(images.map(img => img.attribs.src), ['./_shelf/owner.jpg'])
})

test('an unavailable API leaves an owner link and never falls back to somebody else', async () => {
  const owner = await loadOwner('fork-owner', async () => new Response('', {status:403}))
  const header = renderGallery([{slug:'demo',title:'Demo'}],owner).split('</header>')[0]
  assert.ok(header.includes('@fork-owner'))
  assert.ok(!header.includes('owner.jpg'))
  assert.equal(await loadOwner(null), null)
})

test('avatar requests require the exact GitHub avatar origin', async () => {
  const requests = []
  const owner = await loadOwner('octocat', async url => {
    requests.push(url)
    return Response.json({ avatar_url: 'https://avatars.githubusercontent.com.example.org/u/1' })
  })
  assert.deepEqual(requests, ['https://api.github.com/users/octocat'])
  assert.equal(owner.avatar, undefined)
})
