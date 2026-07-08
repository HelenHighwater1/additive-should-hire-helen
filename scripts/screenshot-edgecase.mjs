/** Edge-case QA shot: activate the Box 1 collision case. */
import { chromium } from 'playwright'

const BASE = process.env.URL ?? 'http://localhost:5173'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(BASE)
await page.getByRole('button', { name: /Same box number/ }).click()
await page.waitForTimeout(1500)
await page.screenshot({ path: 'shots/desktop-edgecase-box1.png', fullPage: true })
await browser.close()
console.log('shots/desktop-edgecase-box1.png')
