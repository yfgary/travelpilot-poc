import { test, expect } from './fixtures'
import descriptor from '../preview/inputs.json' with { type: 'json' }

test('review itinerary keeps the weather hierarchy, real image edges and one set of stay details', async ({ page }) => {
  await page.goto(`http://127.0.0.1:4174/travelpilot-poc/review/#/trip/${descriptor.slug}/itinerary`)
  const forecast = page.locator('.weather-forecast-day')
  await expect(forecast).toHaveCount(5)
  await expect(page.locator('.weather-metrics > div')).toHaveCount(9)
  await expect(forecast.locator('.weather-trend')).toHaveCount(2)
  const selected = await page.locator('.weather-region-selector [aria-pressed=true]').innerText()
  const toggle = page.locator('.weather-toggle')
  await toggle.click()
  await expect(forecast.first().locator('.weather-score-main')).toContainText(selected)
  await expect(forecast.first().locator('.weather-profiles span').first()).toBeVisible()
  for (const card of await forecast.all()) {
    await expect(card.locator('time')).toHaveText(/^\d{2}\/\d{2}\/\d{4} 星期[日一二三四五六]$/)
    await expect(card.locator('.weather-daily-metrics > div')).toHaveCount(10)
    const rows = await card.evaluate(node => ['.weather-forecast-temp', '.weather-score', '.weather-feels', 'dt']
      .map(selector => node.querySelector(selector)!.getBoundingClientRect().top))
    expect(rows.every((y, i) => !i || rows[i - 1] < y)).toBe(true)
  }

  const main = page.locator('main')
  expect(await main.evaluate(el => Math.abs(innerWidth - el.getBoundingClientRect().right))).toBeLessThan(2)
  expect(await main.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  const days = page.locator('.itinerary-day')
  const first = days.first()
  await expect(first.getByTestId('accommodation-card')).toHaveCount(1)
  await expect(first.locator('.day-accommodation').getByRole('link', { name: /^Google Maps：/ }).locator('svg.maps-pin')).toBeVisible()
  const third = days.nth(2)
  if (!(await third.evaluate(node => (node as HTMLDetailsElement).open))) await third.locator('summary').first().click()
  const gallery = third.getByTestId('day-gallery')
  const images = gallery.locator('img')
  await expect(images).toHaveCount(3)
  const [hero, a, b] = await images.evaluateAll(async nodes => Promise.all(nodes.map(async node => {
    const img = node as HTMLImageElement
    await img.decode()
    const { top, bottom, right, left } = img.getBoundingClientRect()
    return { top, bottom, right, left }
  })))
  const gap = await gallery.evaluate(node => parseFloat(getComputedStyle(node).gap))
  if (page.viewportSize()!.width > 700) {
    expect(Math.abs(hero.bottom - b.bottom)).toBeLessThan(2)
    expect(Math.abs(b.top - a.bottom - gap)).toBeLessThan(2)
  } else {
    expect(Math.abs(a.top - b.top)).toBeLessThan(2)
    expect(Math.abs(b.left - a.right - gap)).toBeLessThan(2)
  }
})
