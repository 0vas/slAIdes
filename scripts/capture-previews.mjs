// First run SITE_BASE_PATH=/ make build-all. Use the same URLs as the public site.
import { once } from 'node:events'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-chromium'
import { serveStaticDeck } from './static-decks.mjs'

const browser = await chromium.launch()
const server = serveStaticDeck('dist', 0)
await once(server, 'listening')
const base = 'http://127.0.0.1:' + server.address().port
try {
  const home = await browser.newPage({ javaScriptEnabled: false })
  await home.goto(base)
  const slugs = await home
    .locator('.entry')
    .evaluateAll((links) => links.map((link) => link.pathname.split('/')[1]))
  const selected = process.argv.slice(2)
  for (const slug of selected) if (!slugs.includes(slug)) throw Error('Build this deck first: ' + slug)
  const queue = selected.length ? selected : slugs

  async function capture() {
    while (queue.length) {
      const slug = queue.shift()
      const slidev = existsSync('decks/' + slug + '/slides.md')
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
      const output = 'previews/' + slug
      mkdirSync(output, { recursive: true })
      for (let n = 1; n <= 3; n++) {
        const hash = slidev ? '#/' + n : '#' + n
        await page.goto(base + '/' + slug + '/?capture=' + n + hash, { waitUntil: 'load' })
        if (slidev)
          await page
            .locator('[data-slidev-no="' + n + '"]')
            .first()
            .waitFor()
        await page.evaluate(() => document.fonts.ready)
        // Allow the title/reveal choreography and automatic controls to settle.
        await page.waitForTimeout(2800)
        await page.screenshot({ path: output + '/' + n + '.jpg', quality: 86 })
      }
      console.log(slug)
      await page.close()
    }
  }
  await Promise.all([capture(), capture(), capture()])
} finally {
  server.close()
  await browser.close()
}
