// Run after SITE_BASE_PATH=/ make build-all, or a single-deck build.
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright-chromium'
import { serveStaticDeck } from './static-decks.mjs'

const browser = await chromium.launch()
const server = serveStaticDeck('dist', 0)
await once(server, 'listening')
const url = 'http://127.0.0.1:' + server.address().port
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url })
  await page.goto(url)
  await page.click('#intro button')
  await page.reload()
  assert.equal(await page.locator('#intro').count(), 0)
  const links = await page.locator('.entry').evaluateAll((items) => items.map((item) => item.href))
  assert.ok(links.length)
  async function verifyShelf() {
    const labels = await page.locator('.entry:not([hidden])').evaluateAll((items) => {
      const field = document.documentElement.lang === 'en' ? 'labelEn' : 'label'
      return items.map((item) => item.dataset[field])
    })
    const tapes = page.locator('#stage .tape')
    assert.equal(await tapes.count(), labels.length, 'One VHS per available deck')
    assert.deepEqual(await tapes.locator('.spine .label').allTextContents(), labels)
  }
  await verifyShelf()
  assert.equal(Number(await page.innerText('#number')), Math.floor(links.length / 2) + 1)
  for (const mark of await page
    .locator('.entry')
    .evaluateAll((items) => items.map((item) => item.dataset.logo))) {
    const path = mark === 'slides' ? 'logo.svg' : 'marks/' + mark + '.svg'
    const response = await page.request.get(url + '/_shelf/' + path)
    assert.equal(response.headers()['content-type'], 'image/svg+xml')
  }
  for (const href of links) assert.equal((await page.request.get(href)).status(), 200)
  async function verifyPreview(index) {
    const entry = page.locator('.entry').nth(index)
    const paths = (await entry.getAttribute('data-previews')).split(' ').filter(Boolean)
    if (!paths.length) {
      assert.equal(await page.locator('#screen iframe').getAttribute('src'), links[index])
      return
    }
    for (let i = 0; i < paths.length; i++) {
      if (i === 1) await page.keyboard.press('ArrowRight')
      if (i > 1) await page.click('#forward')
      const img = page.locator('#screen img')
      assert.equal(await img.getAttribute('src'), paths[i])
      await img.evaluate((el) => el.decode())
      assert.ok(await img.evaluate((el) => el.naturalWidth > 0 && el.getBoundingClientRect().width > 0))
    }
    if (paths.length > 1) {
      await page.click('#forward')
      assert.equal(await page.locator('#screen img').getAttribute('src'), paths[0])
    }
  }
  async function openCover(animated = false) {
    const rect = await page.locator('#shelf').boundingBox()
    await page.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2)
    await page.waitForSelector('dialog[open]')
    assert.equal(await page.locator('.extraction').count(), Number(animated))
    if (animated) {
      await page.waitForSelector('.extraction', { state: 'detached' })
      assert.equal(await page.locator('.empty-slot').count(), 0)
    }
    const index = Number(await page.locator('#number').innerText()) - 1
    assert.equal(await page.locator('.details a').evaluate((el) => el.href), links[index])
    assert.equal(
      await page.locator('#title').innerText(),
      await page.locator('.entry strong').nth(index).innerText(),
    )
    await verifyPreview(index)
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({ state: 'hidden' })
  }
  await openCover(true)
  const motion = page.locator('#motion')
  await motion.click()
  assert.equal(await motion.getAttribute('aria-pressed'), 'true')
  await page.reload()
  assert.equal(await motion.getAttribute('aria-pressed'), 'true')
  await openCover()
  await motion.click()
  await page.click('#grid')
  await page.locator('.entry:visible').first().click()
  await page.waitForSelector('dialog[open]')
  assert.equal(await page.locator('.extraction').count(), 0)
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({ state: 'hidden' })
  await page.click('#vhs')
  await page.click('#play')
  await page.waitForSelector('.cassette')
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({ state: 'hidden' })
  assert.equal(await page.locator('.extraction, .empty-slot').count(), 0)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.click('#play')
  await page.waitForSelector('.cassette')
  await page.setViewportSize({ width: 844, height: 390 })
  await page.waitForSelector('.extraction', { state: 'detached' })
  assert.ok(await page.isVisible('#screen'))
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({ state: 'hidden' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.reload()
  assert.equal(await page.locator('#terrain').evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
  if (links.length > 1) {
    async function navigate(key, expected) {
      await page.keyboard.press(key)
      await page.evaluate(() => new Promise(requestAnimationFrame))
      assert.equal(Number(await page.innerText('#number')), expected)
    }
    const start = Number(await page.innerText('#number'))
    for (let i = start + 1; i <= links.length; i++) await navigate('ArrowRight', i)
    assert.ok(await page.isEnabled('#next'))
    await navigate('ArrowRight', 1)
    await navigate('ArrowLeft', links.length)
    for (let i = links.length - 1; i >= 1; i--) await navigate('ArrowLeft', i)
    assert.ok(await page.isEnabled('#prev'))
    await navigate('ArrowLeft', links.length)
    await navigate('ArrowRight', 1)
    // A wrap should animate one slot, never rewind through the whole library.
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => !document.documentElement.hasAttribute('data-reduce-motion'))
    for (const [button, expected] of [['#prev', links.length], ['#next', 1]]) {
      const seen = await page.evaluate(async (button) => {
        const number = () => Number(document.querySelector('#number').textContent)
        const values = new Set([number()])
        document.querySelector(button).click()
        const start = performance.now()
        do {
          await new Promise(requestAnimationFrame)
          values.add(number())
        } while (performance.now() - start < 1000)
        return [...values]
      }, button)
      assert.deepEqual(seen, [expected === 1 ? links.length : 1, expected])
      await verifyShelf()
    }
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.documentElement.hasAttribute('data-reduce-motion'))
    const first = await page.innerText('#number')
    const shelf = await page.locator('#shelf').boundingBox()
    const y = shelf.y + shelf.height / 2
    await page.mouse.move(720, y)
    await page.mouse.wheel(0, 160)
    await page.evaluate(() => new Promise(requestAnimationFrame))
    assert.ok(await page.isHidden('#guide'))
    assert.equal(await page.innerText('#number'), first)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForFunction(() => scrollY === 0)
    await page.mouse.down()
    await page.mouse.move(720 - shelf.height * 0.2, y, { steps: 8 })
    await page.mouse.up()
    await page.waitForFunction((n) => document.querySelector('#number').textContent !== n, first)
    assert.equal(await page.locator('dialog').isVisible(), false)
    await page.click('#prev')
    await page.waitForFunction((n) => document.querySelector('#number').textContent === n, first)
  }
  const selected = await page.innerText('#number')
  await page.click('#nav a[href="#guide"]')
  await page.keyboard.press('ArrowRight')
  await page.click('#nav a[href="#catalogo"]')
  await page.waitForSelector('#nav [href="#catalogo"][aria-current="page"]')
  assert.equal(await page.innerText('#number'), selected)
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [568, 320],
    [812, 375],
    [1445, 628],
    [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'Overflow at ' + width,
    )
    await verifyShelf()
    assert.ok(await motion.isVisible())
    const toggle = await motion.boundingBox()
    assert.ok(toggle.x >= 0 && toggle.x + toggle.width <= width)
    if (links.length > 1) {
      const prev = await page.locator('#prev').boundingBox()
      assert.ok(toggle.x + toggle.width < prev.x && Math.abs(toggle.y - prev.y) < 4)
    }
    assert.equal(await motion.getAttribute('aria-pressed'), 'true')
    assert.equal(await page.locator('#nav a:visible').count(), 2)
    assert.ok(await page.isHidden('#guide'))
    assert.equal(await page.getAttribute('#nav [aria-current]', 'href'), '#catalogo')
    await page.locator('#nav a[href="#guide"]').click({ trial: true })
    for (const label of await page.locator('.owner strong, .owner span span').all()) {
      assert.ok(await label.isVisible(), 'Owner profile must be readable at ' + width)
    }
    if (await page.isVisible('.owner img')) await page.locator('.owner img').evaluate(img => img.decode())
    await page.locator('header .star').click({ trial: true })
    await page.click('#filter')
    assert.equal(await page.locator('#options input:checked').count(), 2)
    const panel = await page.locator('#options').boundingBox()
    assert.ok(panel.x >= 0 && panel.x + panel.width <= width && panel.y + panel.height <= height)
    await page.keyboard.press('ArrowRight')
    assert.notEqual(await page.inputValue('#topic :checked'), '')
    await page.keyboard.press('Escape')
    assert.equal(await page.isVisible('#options'), false)
    assert.ok(await page.locator('#filter').evaluate((el) => document.activeElement === el))
    await page.click('#filter')
    await page.click('#reset')
    assert.equal(await page.inputValue('#topic :checked'), '')
    assert.equal(await page.inputValue('#format :checked'), '')
    assert.equal(Number(await page.innerText('#total')), links.length)
    await openCover()
  }
  await page.click('#grid')
  assert.equal(await page.locator('.entry:visible').count(), links.length)
  async function chooseFilter(group, value) {
    const radios = page.locator('#' + group + ' input')
    const index = await radios.evaluateAll(
      (nodes, key) => nodes.findIndex((node) => node.value === key),
      value,
    )
    assert.ok(index >= 0)
    await radios.nth(index).check()
  }
  const topic = await page.locator('.entry').first().getAttribute('data-topic')
  const format = await page.locator('.entry').first().getAttribute('data-format')
  await page.click('#filter')
  await chooseFilter('topic', topic)
  await chooseFilter('format', format)
  await page.click('#done')
  const expected = await page
    .locator('.entry')
    .evaluateAll(
      (els, [topic, format]) =>
        els.filter((el) => el.dataset.topic === topic && el.dataset.format === format).map((el) => el.href),
      [topic, format],
    )
  assert.deepEqual(
    await page.locator('.entry:visible').evaluateAll((els) => els.map((el) => el.href)),
    expected,
  )
  const shared = await browser.newPage()
  await shared.goto(page.url())
  assert.equal(await shared.getAttribute('#grid', 'aria-pressed'), 'true')
  assert.deepEqual(
    await shared.locator('.entry:visible').evaluateAll((els) => els.map((el) => el.href)),
    expected,
  )
  await shared.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await shared.locator('.entry:visible').first().click()
  await shared.click('#copy-link')
  assert.equal(await shared.inputValue('#manual-link'), expected[0])
  assert.ok(await shared.isVisible('#manual-link'))
  await shared.close()
  await page.click('#vhs')
  assert.equal(Number(await page.innerText('#total')), expected.length)
  await verifyShelf()
  await page.click('#caption')
  assert.ok(expected.includes(await page.locator('.details a').evaluate((el) => el.href)))
  await page.click('#copy-link')
  await page.waitForSelector('#copy-link span:text("Enlace copiado")')
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    await page.locator('.details a').evaluate((el) => el.href),
  )
  await page.click('#close')
  await page.fill('#query', 'no-such-deck-in-this-collection')
  assert.ok(await page.isVisible('#empty'))
  await verifyShelf()
  await page.click('#clear')
  assert.equal(Number(await page.innerText('#total')), links.length)
  await page.click('#grid')
  if (links.some((link) => link.endsWith('/intro-devops-es/'))) {
    await page.fill('#query', 'introduccion devops')
    await page.click('#filter')
    await chooseFilter('topic', 'DevOps')
    await page.click('#reset')
    assert.equal(await page.inputValue('#query'), 'introduccion devops')
    assert.ok(await page.isVisible('.entry[href="./intro-devops-es/"]'))
    await page.fill('#query', '')
  }
  for (let i = 0; i < links.length; i++) {
    await page.locator('.entry img').nth(i).scrollIntoViewIfNeeded()
    await page
      .locator('.entry img')
      .nth(i)
      .evaluate((el) => el.decode())
    await page.locator('.entry').nth(i).click()
    await page.waitForSelector('dialog[open]')
    assert.equal(await page.locator('.details a').evaluate((el) => el.href), links[i])
    await verifyPreview(i)
    await page.click('#close')
  }
  await page.click('#nav a[href="#guide"]')
  assert.ok(await page.isHidden('#catalogo'))
  await page.waitForSelector('#nav [href="#guide"][aria-current="page"]')
  await page.click('#open-library')
  assert.ok(await page.isVisible('.library-heading'))
  assert.equal(await page.getAttribute('#grid', 'aria-pressed'), 'true')
  await page.goBack()
  await page.click('#crear a[href="#agentes"]')
  assert.equal(new URL(page.url()).hash, '#agentes')
  await page.click('#guide-links a[href="#proyecto"]')
  const sampleTitle = 'Pruebas de CI <sin HTML>'
  await page.fill('#demo-title', sampleTitle)
  assert.equal(await page.textContent('#demo-output'), sampleTitle)
  assert.equal(await page.getAttribute('.sample-slide', 'data-tone'), 'wine')
  for (const value of ['violet', 'purple', 'wine']) {
    await page.click('.tones [data-tone=' + value + ']')
    assert.equal(await page.getAttribute('.sample-slide', 'data-tone'), value)
    assert.equal(await page.locator('.tones [aria-pressed=true]').count(), 1)
  }
  await page.fill('#demo-title', 'W'.repeat(38))
  assert.ok(await page.locator('#demo-output').evaluate((el) => el.scrollHeight <= el.clientHeight))
  await page.fill('#demo-title', '')
  assert.ok(await page.textContent('#demo-output'))
  await page.click('#proyecto a[href="#guia"]')
  assert.equal(await page.locator('#guia li:visible').count(), 4)
  const repo = page.locator('#fork-path')
  await repo.fill('octocat/slides-demo')
  assert.equal(await page.getAttribute('#fork-pages', 'href'), 'https://github.com/octocat/slides-demo/settings/pages')
  assert.match(await page.textContent('#guia pre'), /git clone https:\/\/github.com\/octocat\/slides-demo.git/)
  for (const invalid of ['owner/repo?branch=main', 'owner/repo/extra', 'owner/repo#section', 'owner/..']) {
    await repo.fill(invalid)
    assert.equal(await page.locator('#fork-pages[href], #fork-actions[href], #fork-deploy[href]').count(), 0)
  }
  await repo.fill('owner/repo; exit')
  assert.equal(await page.getAttribute('#fork-pages', 'href'), null)
  assert.doesNotMatch(await page.textContent('#guia pre'), /exit/)
  await repo.fill('octocat/slides-demo')
  const forkSteps = await page.locator('#guia li').all()
  for (const [i, step] of forkSteps.entries()) {
    await step.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.locator('.fork-scene').nth(i).waitFor({ state: 'visible' })
    assert.equal(await step.getAttribute('aria-current'), 'step')
  }
  await page.setViewportSize({ width: 390, height: 844 })
  // Let the media query listener move the scenes and the next frame reveal them.
  await page.locator('#guia li .fork-scene:visible').nth(3).waitFor()
  assert.equal(await page.locator('#guia li .fork-scene:visible').count(), 4)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.locator('#guia .fork-demo .fork-scene').first().waitFor({ state: 'attached' })
  await page.click('#guia .links a[href="#agentes"]')
  const editor = page.locator('#create textarea:visible')
  const copy = page.locator('#create .copy-prompt')
  assert.equal(await page.locator('#agentes textarea:visible').count(), 3)
  async function scrollToPrompt(id) {
    const step = page.locator('#' + id)
    await step.evaluate(el => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
    await page.waitForSelector('#' + id + '[aria-current="step"]')
  }
  async function verifyPrompt(key, lang) {
    const field = page.locator('[data-prompt="' + key + '"]:visible')
    assert.equal(await field.getAttribute('lang'), lang)
    const text = await field.inputValue()
    const button = field.locator('xpath=ancestor::li').locator('.copy-prompt')
    await button.click()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), text)
  }
  async function verifyLocale(lang) {
    assert.equal(await page.getAttribute('html', 'lang'), lang)
    assert.ok((await page.title()).startsWith('slAIdes — '))
    assert.equal(await page.textContent('.brand'), 'slAIdes')
    if (await page.isVisible('#guide')) assert.equal(await page.innerText('#create-heading'), lang === 'en' ? 'From idea\nto deck.' : 'De una idea\na un deck.')
    assert.equal(await page.innerText('#language span'), lang.toUpperCase())
    assert.equal(await page.innerText('#nav a[href="#guide"]'), lang === 'en' ? 'Guide' : 'Guía')
    assert.match(await page.getAttribute('#language', 'aria-label'), lang === 'en' ? /Switch to Spanish/ : /Cambiar a inglés/)
  }
  await page.setViewportSize({ width: 1445, height: 628 })
  for (const lang of ['es', 'en']) {
    if (lang === 'en') await page.click('#language')
    await verifyLocale(lang)
    for (const selector of ['#guia .story > div', '.agent-layout > div:first-child']) {
      assert.ok(await page.locator(selector).evaluate(el => {
        const style = getComputedStyle(el)
        return style.position === 'sticky' && parseFloat(style.top) + el.offsetHeight <= innerHeight
      }), selector + ' must fit below the header')
    }
    await scrollToPrompt('prepare')
    assert.ok(await page.locator('.sample-title').isVisible())
    await verifyPrompt('prepare', lang)
    await scrollToPrompt('create')
    for (const kind of ['talk', 'workshop', 'proposal']) {
      await page.click('[data-kind="' + kind + '"]')
      assert.equal(await page.getAttribute('#sample-player', 'data-example'), kind)
      assert.ok(await page.locator('.sample-process').isVisible())
      await verifyPrompt(kind, lang)
    }
    await scrollToPrompt('review')
    assert.equal(await page.getAttribute('.sample-page a', 'href'), 'https://github.com/0vas/slAIdes')
    assert.ok(await page.locator('.sample-page a').isVisible())
    await page.click('#sample-next')
    assert.ok(await page.locator('.sample-title').isVisible())
    await page.click('#sample-prev')
    assert.ok(await page.locator('.sample-page a').isVisible())
    await verifyPrompt('review', lang)
    await page.click('#review [data-next]')
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.click('#language')
  await page.click('[aria-controls="create"]')
  await page.click('[data-kind="talk"]')
  const original = await editor.inputValue()
  await editor.fill('')
  assert.ok(await copy.isDisabled())
  await editor.fill('Mi charla <prueba> & IA')
  await scrollToPrompt('review')
  await scrollToPrompt('create')
  assert.equal(await editor.inputValue(), 'Mi charla <prueba> & IA')
  await verifyPrompt('talk', 'es')
  await page.focus('[data-kind="talk"]')
  await page.keyboard.press('ArrowRight')
  assert.equal(await editor.getAttribute('data-prompt'), 'workshop')
  await page.keyboard.press('ArrowLeft')
  await page.click('#language')
  assert.notEqual(await editor.inputValue(), 'Mi charla <prueba> & IA')
  await page.click('#language')
  assert.equal(await editor.inputValue(), 'Mi charla <prueba> & IA')
  await page.click('#create .prompt-reset')
  assert.equal(await editor.inputValue(), original)
  assert.equal(await page.locator('#agentes').evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
  const mobileGuide = await browser.newPage({ viewport: { width: 320, height: 568 }, reducedMotion: 'reduce' })
  await mobileGuide.goto(url + '/?lang=es#agentes')
  assert.ok(await mobileGuide.isVisible('#agentes'))
  assert.ok(await mobileGuide.isHidden('#catalogo'))
  assert.equal(await mobileGuide.getAttribute('#nav [aria-current]', 'href'), '#guide')
  await mobileGuide.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }))
  await mobileGuide.click('[aria-controls="create"]')
  await mobileGuide.click('#create .copy-prompt')
  assert.ok(await mobileGuide.isVisible('#create .copy-help'))
  assert.ok(await mobileGuide.locator('#create textarea:visible').evaluate((el) =>
    el.selectionStart === 0 && el.selectionEnd === el.value.length))
  assert.ok(await mobileGuide.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await mobileGuide.close()
  await page.click('#guide-links a[href="#casos"]')
  assert.equal(await page.locator('.example').count(), 3)
  await page.locator('.case-tabs button').first().focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await page.isVisible('#case-1'))
  for (const tab of await page.locator('.case-tabs button').all()) {
    await tab.click()
    const example = page.locator('#' + (await tab.getAttribute('aria-controls')))
    assert.ok(await example.isVisible())
    assert.equal(await page.locator('.example:visible').count(), 1)
    for (const img of await example.locator('img').all()) await img.evaluate((el) => el.decode())
    if (!(await example.getAttribute('href')).startsWith('./')) continue
    await example.click()
    assert.equal(
      await page.locator('.details a').evaluate((el) => el.href),
      await example.evaluate((el) => el.href),
    )
    await page.click('#close')
  }
  // Switching locales preserves selection, custom text, shared filters and canonical deck links.
  await page.fill('#demo-title', 'A custom cover')
  await page.click('.brand')
  await page.click('#filter')
  await chooseFilter('topic', topic)
  await chooseFilter('format', format)
  await page.click('#done')
  await page.click('#language')
  assert.equal(await page.getAttribute('html', 'lang'), 'en')
  assert.equal(await motion.getAttribute('aria-label'), 'Reduce motion')
  assert.equal(await page.innerText('nav a[href="#guide"]'), 'Guide')
  assert.equal(await repo.inputValue(), 'octocat/slides-demo')
  assert.equal(await page.getAttribute('#fork-actions', 'href'), 'https://github.com/octocat/slides-demo/actions')

  assert.equal(await page.inputValue('#demo-title'), 'A custom cover')
  assert.equal(await page.getAttribute('header .star', 'href'), 'https://github.com/0vas/slAIdes#:~:text=Star')
  assert.equal(await page.innerText('header .star .full'), 'Star on GitHub')
  assert.equal(await page.inputValue('#topic :checked'), topic)
  assert.equal(await page.inputValue('#format :checked'), format)
  assert.deepEqual(
    await page.locator('.entry:visible').evaluateAll((els) => els.map((el) => el.href)),
    expected,
  )
  const englishURL = page.url()
  assert.equal(new URL(englishURL).searchParams.get('lang'), 'en')
  await page.goto(url)
  assert.equal(await page.getAttribute('html', 'lang'), 'en')
  await page.click('#grid')
  for (const entry of await page.locator('.entry').all()) {
    await entry.click()
    assert.equal(await page.textContent('#title'), await entry.locator('strong').textContent())
    assert.equal(await page.innerText('#copy-link'), 'Copy link')
    assert.equal(
      await page.locator('.details a').evaluate((el) => el.href),
      await entry.evaluate((el) => el.href),
    )
    await page.click('#close')
  }
  await page.click('#language')
  assert.equal(await page.getAttribute('html', 'lang'), 'es')
  await page.goto(englishURL)
  await verifyLocale('en')
  assert.equal(await page.locator('.entry:visible').count(), expected.length)
  await page.setViewportSize({ width: 320, height: 568 })
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.click('#language')
  await verifyLocale('es')
  assert.equal(await page.innerText('header .star .short'), 'Dar estrella')
  assert.deepEqual(errors, [])
  console.log(
    'Verified',
    links.length,
    'decks in ES/EN, unique looping VHS cases, fork guide, editable AI prompts and clipboard fallback, VHS extraction, motion preferences, shareable filters, clipboard and fallback, cards, interactive cover, case selection, preview navigation and illustrated walkthrough and shelf at seven sizes',
  )
} finally {
  server.close()
  await browser.close()
}
