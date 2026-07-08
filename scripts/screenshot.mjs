/**
 * Visual QA helper: screenshots the app at desktop + mobile widths.
 * The app auto-normalizes on load; the tour is pre-dismissed via localStorage.
 * Run: node scripts/screenshot.mjs
 */
import { chromium } from 'playwright'

const BASE = process.env.URL ?? 'http://localhost:5173'
const OUT = 'shots'
const { mkdirSync } = await import('node:fs')
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()

async function shoot(name, width, height, actions) {
  const context = await browser.newContext({ viewport: { width, height } })
  await context.addInitScript(() => localStorage.setItem('k1-tour-seen', '1'))
  const page = await context.newPage()
  await page.goto(BASE)
  await page.waitForTimeout(2800) // let the initial sweep settle
  if (actions) await actions(page)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  await context.close()
  console.log(`${OUT}/${name}.png`)
}

await shoot('desktop-loaded', 1440, 900)
await shoot('desktop-replay-mid', 1440, 900, async (page) => {
  await page.getByRole('button', { name: 'Replay merge' }).click()
  await page.waitForTimeout(500) // capture mid-sweep
})
await shoot('mobile-loaded', 390, 844)

await browser.close()
