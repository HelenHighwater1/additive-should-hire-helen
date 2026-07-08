/** Hover-provenance QA shot: normalize, then hover a canonical field. */
import { chromium } from 'playwright'

const BASE = process.env.URL ?? 'http://localhost:5173'
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
await page.goto(BASE)
await page.getByRole('button', { name: 'Normalize' }).click()
await page.waitForTimeout(3200)
await page.hover('[data-target-path="income.interest"]')
await page.waitForTimeout(600)
await page.screenshot({ path: 'shots/desktop-hover-interest.png', fullPage: false })
await browser.close()
console.log('shots/desktop-hover-interest.png')
