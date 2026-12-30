import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { preview } from 'vite'

const server = await preview({
  build: { outDir: process.argv[2] || 'dist' },
  preview: { host: '127.0.0.1', port: 5291, strictPort: true },
})
const base = 'http://127.0.0.1:5291'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
try {
  const p = await browser.newPage()
  p.setDefaultTimeout(4000)
  p.on('pageerror', (e) => errors.push(e.message))
  const requests = []
  p.on('request', (r) => requests.push(r.url()))
  for (const path of ['/classic', '/classic/']) {
    assert.equal((await p.goto(base + path)).status(), 200)
    assert.equal((await p.reload()).status(), 200)
    await p.waitForSelector('.filters')
    assert.equal(await p.locator('canvas,.sky').count(), 0)
    assert.match(await p.title(), /Classic View/)
  }
  assert(
    !requests.some((r) => /sky-|spiral|stars|moon|ring\.webp|three/i.test(r)),
  )
  console.log('Direct load, refresh and asset isolation passed')
  await p.goto(base + '/classic')
  await p.waitForSelector('.filters')
  const tab = async () => p.keyboard.press('Tab')
  const enter = async () => p.keyboard.press('Enter')
  const active = async (selector) =>
    p.evaluate((s) => document.activeElement.matches(s), selector)
  const until = async (selector) => {
    for (let i = 0; i < 25; i++) {
      if (await active(selector)) return
      await tab()
    }
    throw Error('Could not reach ' + selector)
  }
  await tab()
  assert(await active('.skip'))
  await enter()
  await until('.primary')
  await enter()
  await until('.filters>button:nth-child(4)')
  await enter()
  assert.equal(await p.locator('article').count(), 1)
  await until('.brief')
  const start = await p.evaluate(() => scrollY)
  await enter()
  await p.waitForSelector('dialog[open]')
  assert(await active('#brief-title'))
  await tab()
  assert(await active('dialog a'))
  await p.keyboard.press('Escape')
  await p.waitForSelector('dialog[open]', { state: 'detached' })
  assert(await active('.brief'))
  assert.equal(await p.locator('article').count(), 1)
  assert(Math.abs(start - (await p.evaluate(() => scrollY))) < 3)
  await p.goForward()
  await p.waitForSelector('dialog[open]')
  await p.goBack()
  await p.waitForSelector('dialog[open]', { state: 'detached' })
  console.log(
    'Keyboard skip, filter, briefing focus, Escape, scroll restoration and history passed',
  )
  for (const route of ['/classic', '/']) {
    await p.goto(base + route + '#project-volunteerflow')
    await p.waitForSelector('dialog[open]')
    await p.reload()
    await p.waitForSelector('dialog[open]')
    assert(await active('#brief-title'))
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog[open]', { state: 'detached' })
  }
  const ids = await p
    .locator('main section')
    .evaluateAll((nodes) => nodes.map((n) => n.id))
  for (const id of ids) {
    await p.goto(base + '/classic#' + id)
    await p.waitForSelector('.filters')
    await p.waitForTimeout(230)
    const target = await p.locator('.switch').getAttribute('href')
    console.log(
      id,
      target,
      Math.round((await p.locator('#' + id).boundingBox()).y),
    )
    if (id !== 'top') assert.equal(target, '/#' + id)
    // Locator auto-scroll can move the page behind the sticky header,
    // changing the selected section before the pointer goes down.
    const link = await p.locator('.switch').boundingBox()
    assert(
      link && link.y >= 0 && link.y + link.height <= p.viewportSize().height,
    )
    await p.mouse.click(link.x + link.width / 2, link.y + link.height / 2)
    await p.waitForURL((u) => u.pathname === '/')
    await p.waitForSelector('.horse canvas')
    if (id !== 'top') assert.equal(new URL(p.url()).hash, '#' + id)
    await p.waitForSelector('.filters')
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(450)
    console.log(
      'immersive',
      id,
      await p.locator('.switch').getAttribute('href'),
      Math.round((await p.locator('#' + id).boundingBox()).y),
    )
    if (id !== 'top')
      assert.equal(
        await p.locator('.switch').getAttribute('href'),
        '/classic#' + id,
      )
  }
  const disabled = await browser.newPage({ javaScriptEnabled: false })
  const text = []
  for (const route of ['/', '/classic']) {
    await disabled.goto(base + route)
    text.push(
      await disabled.locator('main section').evaluateAll((sections) =>
        sections.map((section) => {
          const copy = section.cloneNode(true)
          copy
            .querySelectorAll(
              '.phases, .horse, .eclipse, aside, .scroll, #top .actions a[aria-label]',
            )
            .forEach((el) => el.remove())
          return copy.textContent.trim()
        }),
      ),
    )
  }
  assert.deepEqual(text[0], text[1])
  console.log('No-JS section text parity passed')
  const approved = readFileSync('public/resume.pdf')
  const response = await p.request.get(base + '/resume.pdf')
  assert.equal(response.status(), 200)
  assert.match(response.headers()['content-type'], /^application\/pdf/)
  assert(
    approved.equals(await response.body()),
    'Served PDF differs from the approved copy',
  )
  for (const route of ['/', '/classic']) {
    await p.goto(base + route + '#resume')
    await p.waitForSelector('.filters')
    for (const selector of route === '/'
      ? ['#resume']
      : ['#resume', '#top aside']) {
      const scope = p.locator(selector)
      const [view] = await Promise.all([
        p.waitForEvent('popup'),
        scope.getByRole('link', { name: 'View Resume' }).click(),
      ])
      await view.waitForURL(base + '/resume.pdf', {
        waitUntil: 'commit',
        timeout: 5000,
      })
      await view.close()
      const [file] = await Promise.all([
        p.waitForEvent('download'),
        scope.getByRole('link', { name: 'Download Resume' }).click(),
      ])
      assert.equal(file.suggestedFilename(), 'resume.pdf')
      assert(
        approved.equals(readFileSync(await file.path())),
        'Download differs from the approved copy',
      )
      await file.delete()
    }
  }
  console.log('PDF viewing and byte-identical downloads passed in both views')
  const fallback = await browser.newPage()
  await fallback.addInitScript(() => {
    const context = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl') ? null : context.call(this, type, ...args)
    }
  })
  await fallback.goto(base + '/#projects')
  await fallback.waitForSelector('.filters')
  assert.equal(fallback.url(), base + '/#projects')
  assert(
    await fallback
      .locator('.horse canvas')
      .first()
      .evaluate((c) => c.width > 0 && !!c.getContext('2d')),
  )
  console.log('WebGL fallback passed')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  server.httpServer.close()
}
