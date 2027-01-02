import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { test, expect } from './fixtures'
import { seedAuth } from './tripFixtures'
import { japanVersion, mockJapan } from './japanFixtures'
import { waitForInitialTrip } from './tripReadiness'
import { validateTripSnapshot } from '../src/data/schema/trip'
import changes from '../docs/jp2027.3-photos.json' with { type: 'json' }

function candidate() {
  // Reconstruct the .2 publication from its reviewed parent without changing Preview.
  const raw = readFileSync('docs/proposals/jp2027-schema6-unpublished-draft.json', 'utf8')
    .replaceAll('草稿官方內容核對','官方內容核對').replace('，本草稿不填數字','')
  const payload = JSON.parse(raw)
  const duplicate = 'jp27-image-shirakawago'
  payload.images = payload.images.filter((image: {id:string}) => image.id !== duplicate)
  for (const entity of [...payload.days, ...payload.places]) entity.imageIds = entity.imageIds.filter((id:string) => id !== duplicate)
  for (const {placeId, image} of changes.changes) {
    payload.places.find((place:{id:string}) => place.id === placeId).imageIds = [image.id]
    payload.images.push(image)
  }
  payload.days.find((day:{id:string}) => day.id === changes.dayId).imageIds = changes.gallery
  return payload
}

test('release photo manifest covers nine galleries and 37 distinct place covers', () => {
  const payload = candidate()
  expect(createHash('sha256').update(JSON.stringify(payload,null,2)+'\n').digest('hex')).toBe(changes.checksum)
  const result = validateTripSnapshot(payload)
  if (!result.valid) throw new Error(JSON.stringify(result.issues))
  const {days, places, images} = result.snapshot
  const url = (id:string) => images.find(image => image.id === id)!.url
  expect(days).toHaveLength(9)
  for (const day of days) {
    expect(day.imageIds).toHaveLength(3)
    expect(new Set(day.imageIds.map(url)).size).toBe(3)
  }
  expect(places).toHaveLength(37)
  expect(new Set(places.map(place => url(place.imageIds[0]))).size).toBe(37)
  for (const {image, sha256} of changes.changes) {
    expect(image.attribution && image.licenseNote && image.sourceURL).toMatch(/^https:\/\/commons.wikimedia.org\//)
    expect(createHash('sha256').update(readFileSync('dist/'+image.url)).digest('hex')).toBe(sha256)
  }
})

test('published photo set opens full size from the gallery and place cards', async ({page}) => {
  const payload = candidate()
  await seedAuth(page)
  await mockJapan(page, {versions:[{...japanVersion(),schema_version:6,data_version:changes.version,payload}]})
  await page.goto('#/trip/'+payload.trip.slug+'/itinerary')
  await waitForInitialTrip(page,payload.trip.slug)
  await page.getByRole('button',{name:'跳至 DAY 6',exact:true}).click()
  const gallery = page.locator('[data-day-id="'+changes.dayId+'"] .day-gallery')
  await expect(gallery.locator('img')).toHaveCount(3)
  await gallery.locator('.photo-open').nth(1).click()
  const dialog = page.getByRole('dialog',{name:'放大相片'})
  await expect(dialog).toContainText('和田家')
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('展望台')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.getByRole('link',{name:'景點總覽',exact:true}).click()
  const images = page.locator('.attraction-image img')
  await expect(images).toHaveCount(37)
  await images.evaluateAll(nodes=>Promise.all(nodes.map(async node=>{
    const image = node as HTMLImageElement
    image.loading='eager'
    await image.decode()
  })))
  await expect(images).toHaveCount(37)
  await page.locator('.attraction-image .photo-open').first().click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button',{name:'關閉相片'}).click()
  await expect(dialog).toHaveCount(0)
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
})

test('published places combine local names, type, day and reset across widths', async ({page}) => {
  const payload = candidate()
  await seedAuth(page)
  await mockJapan(page, {versions:[{...japanVersion(),schema_version:6,data_version:changes.version,payload}]})
  await page.goto('#/trip/'+payload.trip.slug+'/attractions')
  await waitForInitialTrip(page,payload.trip.slug)
  const cards = page.getByTestId('attraction-card')
  const search = page.getByRole('searchbox',{name:'搜尋景點或地區'})
  const type = page.getByRole('combobox',{name:'景點類型'})
  await expect(cards).toHaveCount(37)
  await search.fill('　国宝 松本城 ')
  await expect(cards).toHaveCount(1)
  await expect(cards).toContainText('國寶・松本城')
  await type.selectOption('shopping')
  await expect(cards).toHaveCount(0)
  await search.fill('')
  await expect(cards).toHaveCount(payload.places.filter((p:{type:string})=>p.type==='shopping').length)
  await page.getByRole('navigation',{name:'景點日期'}).getByRole('button',{name:/^D2 /}).click()
  await expect(cards.first()).toBeVisible()
  for (const card of await cards.all()) {
    await expect(card.locator('.entity-kicker').first()).toHaveText('購物')
    await expect(card.locator('.attraction-badges')).toContainText('D2')
  }
  await page.getByRole('button',{name:'重設篩選'}).click()
  await expect(cards).toHaveCount(37)
  await expect(type).toHaveValue('')
  expect(await page.locator('main').evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true)
})
