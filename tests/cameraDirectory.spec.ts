import { frameSandbox } from '../src/components/liveCam/framePolicy'
import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import descriptor from '../preview/inputs.json' with { type: 'json' }
import catalogue from '../catalogues/cameras.json' with { type: 'json' }

const root = 'http://127.0.0.1:4174/travelpilot-poc/review/'
const url = root + '#/trip/' + descriptor.slug + '/live'
// Explicit, operator-reviewed exceptions to the archived V1 URLs. All day bindings stay pinned.
const replacements: Record<string, [string, string, string?]> = {
  'media-4': ['YiUnKdAq424','1UcjSImOE9s'],
  'media-6': ['GkoIAnOeazM','kGtQ1Xo-9FY'],
  'media-9': ['3Q7Yos70-sQ','yShBvShkX6g'],
  'media-12': ['q-81YL3MAZI','Sqgw0RkNBu0'],
  'media-21': ['-LxeC1RhMrU','-iP1ZMxG9Qs'],
  'media-28': ['5LbQtmFr1Ws','lvfE6qyfQeM','白馬五龍・ALPS360 露台'],
  'media-29': ['aoBkllBoMWQ','https://goryu.panomax.com/','白馬五龍・阿爾卑斯平全景'],
  'media-30': ['xHLUcjh_0NQ','useZjp8ck24','白馬五龍・Escal Plaza 入口'],
  'media-31': ['itaV65JiPSs','UODqKsfRUcM'],
  'media-32': ['D8wGuRhf7EQ','Bvd_ywu_GXo'],
  'media-34': ['jXrh_mQxwl8','gODGFHk-iR8'],
}

test('camera inventory retains V1 days and locations with reviewed replacements', () => {
  const rows = readFileSync('docs/V2_R6_LIVE_CAM_AUDIT.md', 'utf8').split('\n').filter(line => /^\| (image|youtube) ·/.test(line))
  const snapshot = JSON.parse(readFileSync(descriptor.file, 'utf8'))
  expect(catalogue.tripId).toBe(snapshot.trip.id)
  expect(catalogue.sources).toHaveLength(44)
  expect(new Set(catalogue.sources.map(cam => cam.sourceURL)).size).toBe(44)
  expect(rows).toHaveLength(44)
  rows.forEach((row, i) => {
    const [, name, sourceURL, dates, officialURL] = row.split('|').map(value => value.trim())
    const cam = catalogue.sources[i]
    expect(cam.id).toBe('media-' + (i + 1))
    expect(cam.routeDayIds).toEqual(dates.split(', ').map(day => snapshot.days[Number(day.slice(1)) - 1].id))
    const replacement = replacements[cam.id]
    if (!replacement) {
      expect(cam).toMatchObject({ label: name.split(' · ')[1], sourceURL, officialURL,
        sourceType: name.startsWith('image') ? 'image' : 'embed' })
      return
    }
    const [before, after, label] = replacement
    expect(sourceURL).toBe('https://www.youtube-nocookie.com/embed/' + before)
    expect(officialURL).toBe('https://www.youtube.com/watch?v=' + before)
    const external = after.startsWith('https:')
    expect(cam).toMatchObject({
      sourceType: external ? 'external' : 'embed', label: label ?? name.split(' · ')[1],
      sourceURL: external ? after : sourceURL.replace(before, after),
      officialURL: external ? after : officialURL.replace(before, after),
      statusURL: expect.stringMatching(/^https:\/\//),
    })
    if (label) expect(cam.description).toBeTruthy()
  })
})

test('camera directory loads only the chosen media, supports retry and stops on day or trip change', async ({ page }) => {
  const requests: string[] = []
  const frame = catalogue.sources.find(cam => cam.sourceType === 'embed')!
  const image = catalogue.sources.find(cam => cam.sourceType === 'image')!
  await page.route('**/*', route => {
    const target = route.request().url()
    if (target.startsWith(root)) return route.continue()
    requests.push(target)
    if (target === frame.sourceURL) return route.fulfill({ contentType: 'text/html', body: '<p>Controlled frame</p>' })
    if (target.startsWith(image.sourceURL + '?tp_refresh=')) {
      const width = requests.length === 3 ? 640 : 800
      return route.fulfill({ contentType: 'image/svg+xml', headers: { 'Cache-Control': 'public, max-age=3600' },
        body: `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="360"/>` })
    }
    return route.abort()
  })
  await page.goto(url)
  const list = page.locator('.camera-directory'), choices = list.locator('.camera-choice > button')
  await expect(choices).toHaveCount(44)
  await expect(page.getByTestId('camera-card')).toHaveCount(7)
  expect(requests).toEqual([])
  await choices.first().click()
  await expect(list.frameLocator('iframe').getByText('Controlled frame')).toBeVisible()
  await expect(list.locator('.camera-viewer > a:first-child')).toHaveAttribute('href', frame.officialURL)
  await expect(list.locator('iframe')).toHaveAttribute('sandbox', 'allow-scripts allow-presentation allow-same-origin')
  await expect(list.locator('iframe')).toHaveAttribute('referrerpolicy', 'strict-origin')
  await expect(list.getByRole('link')).toHaveAttribute('href', frame.officialURL)
  await list.getByRole('button', { name: '圖片 11' }).click()
  await expect(list.locator('iframe')).toHaveCount(0)
  await expect(choices).toHaveCount(11)
  await choices.first().click()
  await expect(list.getByText('暫時未能載入畫面，請使用上方來源連結。')).toBeVisible()
  await expect(list.locator('.camera-viewer > a:first-child')).toHaveAttribute('href', image.officialURL)
  await list.getByRole('button', { name: '重新嘗試載入' }).click()
  await expect(list.locator('time')).toBeVisible()
  await expect(list.getByRole('link', {name:/來源/})).toHaveAttribute('href', image.officialURL)
  await expect(list.getByRole('link', {name:/直接開啟原圖/})).toHaveAttribute('href', image.sourceURL)
  const still = list.locator('img')
  await expect(still).toHaveJSProperty('naturalWidth', 640)
  const retryURL = await still.getAttribute('src')
  await list.getByRole('button', { name: '重新載入圖片' }).click()
  await expect(still).toHaveJSProperty('naturalWidth', 800)
  const reloadURL = await still.getAttribute('src')
  expect(reloadURL).not.toEqual(retryURL)
  for (const address of [retryURL, reloadURL]) {
    const parsed = new URL(address!)
    expect(parsed.search).toMatch(/^\?tp_refresh=[a-f0-9-]{36}$/)
    parsed.search = ''
    expect(parsed.href).toEqual(image.sourceURL)
  }
  await expect(list.getByRole('link', {name:/來源/})).toHaveAttribute('href', image.officialURL)
  await expect(list.locator('time')).toBeVisible()
  await page.getByRole('navigation', {name:'Live Cam 行程日期'}).getByRole('button',{name:/^D3/}).click()
  await expect(list.locator('img,iframe')).toHaveCount(0)
  await expect(choices).toHaveCount(4)
  await list.getByRole('searchbox').fill('小布施')
  await expect(choices).toHaveCount(1)
  expect(requests).toEqual([frame.sourceURL, image.sourceURL, retryURL, reloadURL])
  await page.goto(root + '#/trip/demo-road-trip/live')
  await expect(page.getByTestId('camera-card').first()).toBeVisible()
  await expect(list).toHaveCount(0)
})

test('only exact third-party privacy player URLs in a requested viewer get provider storage', () => {
  const restricted = 'allow-scripts allow-presentation'
  const provider = 'https://www.youtube-nocookie.com'
  const app = 'https://example.org'
  const source = provider + '/embed/abcdefghijk'
  expect(frameSandbox(source, false, app)).toBe(restricted)
  expect(frameSandbox(source, true, provider)).toBe(restricted)
  for (const other of [undefined, app, source + '?next=abc', source + '/more', source.replace('https:', 'http:'),
    source.replace('.com/', '.com.example.org/'), source.replace('.com/', '.com@evil.invalid/'), source.replace('embed', 'watch')]) {
    expect(frameSandbox(other, true, app)).toBe(restricted)
  }
  for (const cam of catalogue.sources.filter(c => c.sourceType === 'embed')) {
    expect(frameSandbox(cam.sourceURL, true, app)).toBe(restricted + ' allow-same-origin')
  }
})

test('official alternatives stay accessible on stalled and failed stills without background requests', async ({page}) => {
  const requests: string[] = []
  const roads = catalogue.sources.filter(c => c.sourceURL.includes('douro.pref.'))
  expect(roads).toHaveLength(9)
  await page.clock.install({time:new Date('2027-01-01T16:12:34Z')})
  let release!: () => void
  const stalled = new Promise<void>(resolve => { release = resolve })
  await page.route('**/*', async route => {
    const target = route.request().url()
    if (target.startsWith(root)) return route.continue()
    requests.push(target)
    if (target === roads[0].sourceURL) await stalled
    if (target.startsWith(roads[0].sourceURL + '?tp_refresh=')) return route.fulfill({
      contentType:'image/svg+xml', body:'<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"/>',
    })
    return route.abort()
  })
  await page.goto(url)
  const list = page.locator('.camera-directory')
  const open = list.locator('.camera-viewer')
  await list.getByRole('button', {name: /茶屋野（往平湯）/}).click()
  await open.locator('img').scrollIntoViewIfNeeded()
  await expect.poll(() => requests.length).toBe(1)
  // Lazy image requests can start before IntersectionObserver arms the visible deadline.
  await expect(open.getByRole('status')).toHaveText('正在載入圖片…')
  await page.clock.fastForward(9000)
  await expect(open.getByRole('status')).toContainText('圖片仍未收到')
  expect(requests).toEqual([roads[0].sourceURL])
  release()
  await expect(open.getByRole('button',{name:'重新嘗試載入'})).toBeVisible()
  await expect(open.getByRole('link',{name:/備用資訊/})).toHaveAttribute('href','https://www.cbr.mlit.go.jp/takayama/cctv/cctv_awa.html')
  await expect(open).toContainText('角度同本站唔同')
  await open.getByRole('button',{name:'重新嘗試載入'}).click()
  await expect(open.locator('time')).toContainText('01:12')
  await expect(open).toContainText('Asia/Tokyo')
  await page.context().setOffline(true)
  await expect(open.locator('time')).toHaveCount(0)
  await page.context().setOffline(false)
  await list.getByRole('button',{name:/岩瀨橋/}).click()
  await expect(open.getByRole('link',{name:/備用資訊/})).toHaveAttribute('href','https://shirakawa-going.jp/')
  await expect(open).toContainText('未能反映')
  expect(await open.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
})

test('changed streams have a separate operator link and explicit player reload, panorama is external only', async ({page}) => {
  const requests: string[] = []
  await page.route('**/*', route => {
    const target = route.request().url()
    if (target.startsWith(root)) return route.continue()
    requests.push(target)
    return route.fulfill({contentType:'text/html',body:'<p>Test player only</p>'})
  })
  await page.goto(url)
  const list = page.locator('.camera-directory')
  await list.getByRole('button',{name:/消防署/}).click()
  await expect(list.getByRole('link',{name:/官方網站/})).toHaveAttribute('href','https://www.town.karuizawa.lg.jp/page/2137.html')
  const player = 'https://www.youtube-nocookie.com/embed/1UcjSImOE9s'
  await expect.poll(() => requests).toEqual([player])
  await list.getByRole('button',{name:'重新載入播放器'}).click()
  await expect.poll(() => requests).toEqual([player,player])
  await list.getByRole('button',{name:'外部 1'}).click()
  await list.getByRole('button',{name:/阿爾卑斯平全景/}).click()
  await expect(list.locator('iframe,img')).toHaveCount(0)
  await expect(list.getByRole('link',{name:/全景/})).toHaveAttribute('href','https://goryu.panomax.com/')
  await expect(list).toContainText('歷史畫面')
  expect(requests).toEqual([player,player])
})
