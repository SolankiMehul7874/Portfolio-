import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const url = process.env.PORTFOLIO_URL ?? 'http://localhost:3000'
const errors = []

async function check(mode) {
  const mobile = mode === 'mobile'
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 800 },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
  })
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  if (mode === 'low-memory' || mode === 'desktop' || mode === 'fallback') {
    await page.addInitScript((low) => {
      Object.defineProperty(navigator, 'deviceMemory', { get: () => (low ? 2 : 8) })
      Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8 })
    }, mode === 'low-memory')
  }
  if (mode === 'fallback') {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : original.call(this, type, ...args)
      }
    })
  }
  const jump = async (value) =>
    page.evaluate((p) => {
      window.__lenis.scrollTo(p * window.__lenis.limit, { immediate: true })
    }, value)
  const button = (name) => page.getByRole('button', { name }).first()
  const title = page.locator('.case-label h3')
  await page.goto(url, { timeout: 90000 })
  await page.waitForFunction(() => window.__lenis && document.querySelector('.on-air'))
  await page.locator(mode === 'desktop' ? '.broadcast-canvas canvas' : '.flat-screens').waitFor()
  if (mode === 'desktop') {
    assert.equal(await page.getByRole('button', { name: /character view|first person/i }).count(), 0)
    for (const key of ['e', 'q']) {
      await page.keyboard.press(key)
      assert.equal(await page.locator('.opening.on-air').count(), 1)
      assert.equal(await page.locator('.broadcast-canvas canvas').count(), 1)
    }
  }
  await button(/View projects/).click()
  await page.waitForFunction(() => Math.abs(window.__lenis.progress - 0.62) < 0.001)
  assert.equal(await title.textContent(), 'AETHER')
  await page.waitForTimeout(500)
  await button('Next project').click()
  await title.filter({ hasText: 'GATE Insight' }).waitFor()
  await page.waitForTimeout(450)
  await page.keyboard.press('ArrowRight')
  await title.filter({ hasText: 'PG Manager' }).waitFor()
  await page.waitForTimeout(450)
  const { width, height } = page.viewportSize()
  await page.mouse.move(width * 0.6, height * 0.47)
  await page.mouse.down()
  await page.mouse.move(width * 0.3, height * 0.47, { steps: 5 })
  await page.mouse.up()
  await title.filter({ hasText: 'CyberLens' }).waitFor()
  await button(/View case study/).click()
  assert.equal(await page.locator('#case-study-title').textContent(), await title.textContent())
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await jump(0.718)
  await title.filter({ hasText: 'Q-Shield' }).waitFor()
  if (mode !== 'desktop') {
    await page.locator('.flat-gallery button[aria-label="Q-Shield"]').waitFor({ state: 'visible' })
    assert.equal(await page.locator('.flat-gallery button').count(), 3)
  }
  await jump(0.28)
  await page.locator('.school-years button').last().click()
  await page.locator('.school-entry h2').filter({ hasText: 'TechShastra' }).waitFor()
  await page.keyboard.press('ArrowLeft')
  await page.locator('.school-entry strong').filter({ hasText: '2025' }).waitFor()
  await jump(0.369)
  await page.locator('.tool-node').first().waitFor()
  assert.equal(await page.locator('.skill-areas button').count(), 5)
  assert.equal(await page.locator('.tool-node').count(), 5)
  if (mode !== 'desktop') {
    assert.equal(await page.locator('.skill-points').getAttribute('width'), '432')
    assert.equal(await page.locator('.broadcast-canvas').count(), 0)
  }
  await page.locator('.skill-areas button').filter({ hasText: 'AI & data' }).click()
  await page.locator('.tool-node').filter({ hasText: 'Pandas' }).click()
  await page.locator('.example-link').click()
  assert.equal(await page.locator('#case-study-title').textContent(), 'GATE Insight')
  await page.locator('.frame-picker button').nth(1).click()
  assert.equal(
    await page.locator('.frame-picker button').nth(1).getAttribute('aria-pressed'),
    'true',
  )
  await button('Enlarge screenshot').click()
  await page.locator('.work-zoom').waitFor()
  await page.keyboard.press('Escape')
  await page.locator('.work-zoom').waitFor({ state: 'hidden' })
  await button(/All projects/).click()
  await page.locator('.project-index button').filter({ hasText: 'Prime News' }).click()
  assert.equal(await page.locator('#case-study-title').textContent(), 'Prime News')
  await button('Close case study').click()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await jump(0.15)
  await button(/Full profile/).click()
  assert.equal(await page.locator('#case-study-title').textContent(), 'Mehul Solanki')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  for (const p of [0.28, 0.39, 0.48, 0.81, 0.97]) {
    await jump(p)
    await page.locator('.chapter-stage').waitFor()
    await page.waitForTimeout(350)
  }
  await page.locator('.contact-projects button').filter({ hasText: 'PG Manager' }).click()
  assert.equal(await page.locator('#case-study-title').textContent(), 'PG Manager')
  await page.keyboard.press('Escape')
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  await button(/RETURN TO TOP/).click()
  await page.waitForFunction(() => window.__lenis.progress === 0)
  await page.locator('.opening').waitFor()
  await page.close()
  console.log(mode + ' passed')
}
try {
  for (const mode of ['desktop', 'mobile', 'low-memory', 'reduced', 'fallback']) await check(mode)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
