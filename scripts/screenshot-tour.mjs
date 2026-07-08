/** Tour QA: capture each tour step on desktop + the mobile-only card. */
import { chromium } from 'playwright'

const BASE = process.env.URL ?? 'http://localhost:5173'
const browser = await chromium.launch()

// Desktop: fresh storage so the tour shows.
const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await desktop.goto(BASE)
await desktop.waitForTimeout(800)
for (let i = 1; i <= 5; i++) {
  await desktop.screenshot({ path: `shots/tour-desktop-${i}.png` })
  const next = desktop.getByRole('button', { name: /Next|Get started/ })
  await next.click()
  await desktop.waitForTimeout(700)
}
await desktop.screenshot({ path: 'shots/tour-desktop-after.png' })
await desktop.close()

// Mobile: expect the extra small-screen card (6 steps).
const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } })
await mobile.goto(BASE)
await mobile.waitForTimeout(800)
await mobile.getByRole('button', { name: 'Next' }).click()
await mobile.waitForTimeout(500)
await mobile.screenshot({ path: 'shots/tour-mobile-card2.png' })
await mobile.close()

await browser.close()
console.log('tour shots done')
