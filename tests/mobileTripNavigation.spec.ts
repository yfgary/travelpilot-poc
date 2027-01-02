import { test, expect } from './fixtures'
import { seedAuth } from './tripFixtures'
import { mockJapan, japan } from './japanFixtures'
import { waitForInitialTrip } from './tripReadiness'

test('trip day follows itinerary, camera and progress controls without stale filters', async ({ page }, info) => {
  await page.addInitScript(() => localStorage.setItem('travelpilot.font-size', 'large'))
  await seedAuth(page)
  await mockJapan(page)
  await page.goto('#/trip/' + japan.trip.slug + '/itinerary')
  await waitForInitialTrip(page, japan.trip.slug)
  const tabs = page.locator('.trip-navigation')
  const strip = page.locator('.trip-days')
  const mobile = page.viewportSize()!.width <= 700
  if (mobile) {
    expect(await tabs.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1)
    expect((await page.locator('.app-header').boundingBox())!.height).toBeLessThanOrEqual(52)
    expect((await page.locator('.status-dock').boundingBox())!.height).toBe(0)
  }
  await expect(strip).toBeInViewport()
  await strip.getByRole('button', {name:'跳至 DAY 6'}).click()
  if (mobile) {
    const header = page.locator('.app-header')
    await expect(header).toHaveAttribute('data-compact', 'false')
    await page.mouse.move(150, 350)
    await page.mouse.wheel(0, 360)
    await expect(header).toHaveAttribute('data-compact', 'true')
    await expect(header).toHaveCSS('height', '0px')
    await page.mouse.wheel(0, -90)
    await expect(header).toHaveAttribute('data-compact', 'false')
    await expect(header.getByRole('link', { name: '設定' })).toBeInViewport()
  }
  for (const label of ['Live Cam', '今日模式', '詳細行程']) {
    await tabs.getByRole('link', {name:label}).click()
    await expect(strip).toHaveAttribute('aria-label', label === '詳細行程' ? '行程日期' : label === 'Live Cam' ? 'Live Cam 行程日期' : '今日模式行程日期')
    await expect(strip.locator('[aria-pressed=true] .day-jump-number')).toHaveText(/^D6/)
    await expect(strip.locator('[aria-pressed=true]')).toBeInViewport()
    await page.locator('main').evaluate(el => el.scrollTop = el.scrollHeight * .6)
    await expect.poll(async () => {
      const a = (await tabs.boundingBox())!, b = (await strip.boundingBox())!
      return a && b ? Math.abs(b.y - a.y - a.height) : Infinity
    }).toBeLessThan(2)
    if (label === '今日模式') {
      const focus = page.locator('.today-current h3')
      const previous = await focus.innerText()
      await page.locator('.today-advance').click()
      await expect(focus).not.toHaveText(previous)
      if (mobile) {
        await expect(page.locator('.today-current .today-controls')).toBeInViewport()
        await expect(focus).toBeInViewport()
        await page.screenshot({ path:info.outputPath('mobile-progress.png') })
      }
      await page.getByRole('button', { name:'← 上一項' }).click()
      await expect(focus).toHaveText(previous)
    }
  }
  await expect(page.locator('details[data-day-id="'+japan.days[5].id+'"]')).toHaveAttribute('open','')
  await tabs.getByRole('link', {name:'Live Cam'}).click()
  await strip.getByRole('button', {name:'全部'}).click()
  await expect(strip.getByRole('button', {name:'全部'})).toHaveAttribute('aria-pressed','true')
})
