import assert from 'node:assert/strict'
import { preview } from 'vite'
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const server = await preview({ preview: { host: '127.0.0.1', port: 5186 } })
const url = server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const out = 'test-results/astra'
mkdirSync(out, { recursive: true })
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 500,
      hasTouch: width < 500,
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.setDefaultTimeout(4000)
    const capture = async (label) => {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        label + ' overflow',
      )
      await page.screenshot({
        path: out + '/' + width + '-' + label + '.jpg',
        quality: 86,
      })
    }
    await page.goto(url)
    await page.waitForSelector('.motion')
    await page.waitForTimeout(400)
    const timing = await page.evaluate(() => [
      performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
      [
        ...performance.getEntriesByType('navigation'),
        ...performance.getEntriesByType('resource'),
      ].reduce((n, r) => n + r.transferSize, 0),
    ])
    console.log(width, 'FCP ms, bytes', timing)
    assert(timing[1] < 3000000)
    const cross = () =>
      page.evaluate(() =>
        scrollBy(
          0,
          document.querySelector('#projects h2').getBoundingClientRect().top -
            innerHeight * 0.72,
        ),
      )
    const lane = page.locator('.crossing')
    await capture('top')
    for (let i = 0; i < 66 && (await lane.isHidden()); i++) {
      await page.mouse.wheel(0, 22)
      await page.waitForTimeout(52)
    }
    assert.equal(
      await page
        .locator('#top>div')
        .first()
        .evaluate((el) => getComputedStyle(el).opacity),
      '1',
    )
    await lane.waitFor({ state: 'visible' })
    const started = Date.now()
    const landing = await page.locator('#projects h2').boundingBox()
    for (let t = 0; t <= 3000; t += 300) {
      await page.waitForTimeout(Math.max(0, started + t - Date.now()))
      await capture('horse-' + t)
      if (t === 2400)
        assert.equal(
          await page
            .locator('#projects h2')
            .evaluate((e) => getComputedStyle(e).opacity),
          '0',
          'Particles should hold the title alone',
        )
    }
    await lane.waitFor({ state: 'hidden' })
    assert.equal(
      (await page.locator('#projects h2').boundingBox()).y,
      landing.y,
      'Projects moved during the animation',
    )
    assert.equal(await page.locator('#experience .rotor').count(), 1)
    assert.equal(await page.locator('#projects article .rotor').count(), 0)
    assert.equal(await page.locator('#projects article .chart').count(), 6)
    const jump = async (selector) =>
      page
        .locator(selector)
        .first()
        .evaluate((el) => el.scrollIntoView())
    await jump('#top')
    await page.waitForTimeout(180)
    await cross()
    await lane.waitFor({ state: 'visible' })
    const fps = await page.evaluate(
      () =>
        new Promise((resolve) => {
          let first = 0,
            n = 0
          function count(t) {
            first ||= t
            if (t - first >= 2200) resolve(Math.round((n * 1000) / (t - first)))
            else {
              n++
              requestAnimationFrame(count)
            }
          }
          requestAnimationFrame(count)
        }),
    )
    console.log(width, 'headless crossing fps', fps)
    await lane.waitFor({ state: 'hidden' })
    await jump('#top')
    await page.waitForTimeout(140)
    const distance = Math.round(
      (await page.locator('#projects h2').boundingBox()).y - 135,
    )
    await page.mouse.wheel(0, distance)
    await lane.waitFor({ state: 'visible' })
    await page.waitForTimeout(850)
    await capture('flick')
    assert(await lane.isVisible())
    await page.waitForTimeout(700)
    await capture('skid')
    await lane.waitFor({ state: 'hidden' })
    const ids = await page
      .locator('main section:not(#top)')
      .evaluateAll((nodes) => nodes.map((n) => n.id))
    for (const id of ids) {
      await jump('#' + id)
      await page.waitForTimeout(190)
      await capture(id)
      if (id === 'education') {
        await page.waitForTimeout(1300)
        await capture('moons')
      }
      if (id === 'experience') {
        await page.waitForTimeout(1850)
        await capture('timeline')
      }
      if (id === 'projects') {
        for (const key of await page
          .locator('[data-project]')
          .evaluateAll((nodes) => nodes.map((n) => n.dataset.project))) {
          await jump('[data-project="' + key + '"]')
          await page.waitForTimeout(620)
          await capture(key)
          const object = page.locator('[data-space="' + key + '"]')
          await object.evaluate((el) => el.scrollIntoView({ block: 'center' }))
          await page.waitForTimeout(220)
          if (key === 'coursework')
            await object.hover({ position: { x: 20, y: 20 } })
          await object.screenshot({
            path: out + '/' + width + '-object-' + key + '.jpg',
          })
        }
      }
      if (id === 'leadership') {
        await page
          .locator('.galaxies')
          .evaluate((el) => el.scrollIntoView({ block: 'center' }))
        await page.waitForTimeout(400)
        await capture('galaxies')
      }
      if (id === 'skills') {
        await page.waitForSelector('.transfer i', { state: 'attached' })
        await page.waitForTimeout(360)
        await capture('spiral')
        await page.waitForTimeout(790)
        await capture('flight')
        await page.mouse.wheel(0, 260)
        await page.waitForTimeout(320)
        await capture('settle')
        await page.getByRole('button', { name: 'React', exact: true }).click()
        await page.waitForTimeout(480)
        await capture('matched')
        const count = await page.locator('.evidence a').count()
        assert(count >= 2)
        assert.equal(
          await page.locator('.connections path').count(),
          width > 950 ? count : 0,
        )
        assert.equal(
          await page.locator('#skills .star').count(),
          width > 950 ? await page.locator('#skills button').count() : 0,
        )
      }
    }
    await page.waitForTimeout(2200)
    await capture('return')
    for (const id of ids.reverse()) {
      await page.evaluate(
        (id) =>
          scrollBy(
            0,
            document.getElementById(id).getBoundingClientRect().top -
              innerHeight * 0.43,
          ),
        id,
      )
      await page.waitForTimeout(510)
      await capture(id + '-transition')
    }
    await jump('#top')
    await page.waitForFunction(() => scrollY < 2)
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    )
    await cross()
    await lane.waitFor({ state: 'visible' })
    await jump('#experience')
    await lane.waitFor({ state: 'hidden' })

    for (const id of ['projects', 'experience', 'about', 'top']) {
      const a = page.locator('header a[href="#' + id + '"]')
      await a.click()
      await page.waitForTimeout(150)
      assert(await lane.isHidden())
      assert.equal(await a.getAttribute('aria-current'), 'location')
      const header = await page.locator('header').boundingBox()
      const heading = await page
        .locator('#' + id + ' ' + (id === 'top' ? 'h1' : 'h2'))
        .first()
        .boundingBox()
      assert(
        heading.y >= header.height - 1 && heading.y < height,
        id + ' hidden',
      )
      await capture(id + '-link')
    }
    for (const link of await page.locator('header a').all()) {
      assert(
        await link.evaluate((el) => {
          const r = el.getBoundingClientRect()
          return (
            document
              .elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
              ?.closest('a') === el
          )
        }),
      )
    }
    assert.equal(
      await page.locator('.social a[aria-label=GitHub]').getAttribute('href'),
      'https://github.com/Aarynjeet',
    )
    assert.equal(
      await page.locator('.social a[aria-label=LinkedIn]').getAttribute('href'),
      'https://www.linkedin.com/in/aarynjeet/',
    )
    assert(
      (
        await page.locator('.social a[aria-label=Email]').getAttribute('href')
      ).startsWith('mailto:'),
    )
    const [pdf] = await Promise.all([
      page.waitForEvent('popup'),
      page.locator('header .primary').click(),
    ])
    await pdf.waitForURL('**/resume.pdf')
    await pdf.close()
    for (const el of ['header', '#top'])
      assert(
        (
          await page
            .locator(el)
            .evaluate((e) => getComputedStyle(e).backgroundImage)
        ).includes('starfield'),
      )
    await page.locator('header a[href="#about"]').click()
    const portrait = page.locator('.portrait')
    await portrait.evaluate((e) => e.scrollIntoView({ block: 'center' }))
    await portrait.locator('img').evaluate((e) => e.decode())
    const summary = portrait.locator('summary')
    assert.equal(
      await portrait.locator('details').evaluate((e) => e.open),
      false,
    )
    if (width < 500) await summary.tap()
    else await summary.press('Enter')
    assert(await portrait.locator('p').isVisible())
    await capture('portrait-open')
    await summary.press('Space')
    assert(await portrait.locator('p').isHidden())
    await jump('#top')
    await page.locator('.motion').click()
    await page.waitForTimeout(100)
    const still = async () =>
      page
        .locator('#top canvas')
        .first()
        .evaluate((c) => c.toDataURL())
    const paused = await still()
    await page.waitForTimeout(250)
    assert(paused === (await still()))
    await cross()
    await page.waitForTimeout(200)
    assert(await lane.isHidden())
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(() => sessionStorage.clear())
    await page.goto(url + '?reduced')
    await page.waitForSelector('.filters')
    await cross()
    await page.waitForTimeout(300)
    assert(await lane.isHidden())
    await capture('reduced')
    await page.goto(url + 'classic')
    assert.equal(page.url(), url)
    const plain = await browser.newPage({
      viewport: { width, height },
      javaScriptEnabled: false,
    })
    await plain.goto(url)
    await plain.locator('.portrait summary').click()
    assert(await plain.locator('.portrait p').isVisible())
    assert.equal(await plain.locator('article').count(), 6)
    await plain.close()
    assert.deepEqual(errors, [])
    console.log(width, 'motion, reverse, navigation and layout checks passed')
    await page.close()
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
