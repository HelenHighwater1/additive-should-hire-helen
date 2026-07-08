/**
 * Visual QA helper: screenshots the app at desktop + mobile widths,
 * before and after clicking Normalize. Run: node scripts/screenshot.mjs
 */
import { chromium } from 'playwright'

const BASE = process.env.URL ?? 'http://localhost:5173'
const OUT = 'shots'
const { mkdirSync } = await import('node:fs')
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()

async function shoot(name, width, height, actions) {
  const page = await browser.newPage({ viewport: { width, height } })
  await page.goto(BASE)
  await page.waitForTimeout(600)
  if (actions) await actions(page)
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true })
  await page.close()
  console.log(`${OUT}/${name}.png`)
}

await shoot('desktop-initial', 1440, 900)
await shoot('desktop-normalized', 1440, 900, async (page) => {
  await page.getByRole('button', { name: 'Normalize' }).click()
  await page.waitForTimeout(2600)
})
await shoot('mobile-initial', 390, 844)
await shoot('mobile-normalized', 390, 844, async (page) => {
  await page.getByRole('button', { name: 'Normalize' }).click()
  await page.waitForTimeout(2600)
})

await browser.close()
