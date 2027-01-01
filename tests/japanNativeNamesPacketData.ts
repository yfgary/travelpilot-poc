import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { expect } from './fixtures'
import type { TripSnapshot } from '../src/data/schema/trip'

export const nativePacket = JSON.parse(readFileSync('tests/fixtures/japan-native-names-packet9.json','utf8')) as {
  priorCandidateSha256: string; fields: { kind:'transport'|'navigationTarget'; id:string; localName:string }[];
  sources: TripSnapshot['sources']; sourceInsertBeforeLastCount: number;
}
export const navigationReview = JSON.parse(readFileSync('docs/proposals/jp2027-source-review.json','utf8')).navigationReview20270101 as {
  edits: { id: string; field: string; before: unknown; after: unknown }[]
  priorCandidateSha256: string; names: Record<string, string>; sources: TripSnapshot['sources']
}

export const routeReview = JSON.parse(readFileSync('docs/proposals/jp2027-source-review.json','utf8')).review20270102 as {
  roadSuffixes: Record<string,string>; sources: TripSnapshot['sources']
  segmentCharges: Record<string, { currency:string; amount:number; notes:string }>
}

export const guideReview = JSON.parse(readFileSync('docs/proposals/jp2027-source-review.json','utf8')).placeGuides60 as {
  priorCandidateSha256: string
  previous: { id: string; fields: Record<string, unknown> }[]
  sources: TripSnapshot['sources']
}

export function restoreDraft15<T extends TripSnapshot>(snapshot:T):T {
  const r = structuredClone(snapshot)
  expect(r.sources.splice(-guideReview.sources.length)).toEqual(guideReview.sources)
  expect(guideReview.previous.map(p => p.id)).toEqual(r.places.map(p => p.id))
  r.places.forEach((place, index) => {
    const { fields } = guideReview.previous[index]
    for (const key of ['longDescription', 'whyVisit', 'history', 'localImportance', 'takeaway', 'whatToSee', 'sourceIds']) {
      if (Object.hasOwn(fields, key)) Reflect.set(place, key, structuredClone(fields[key]))
      else Reflect.deleteProperty(place, key)
    }
    if (place.id === 'jp27-place-matsumoto-projection') {
      expect(place.closing).toBe('21:30')
      expect(fields.closing).toBe('22:00')
      place.closing = '22:00'
    }
  })
  expect(guideReview.priorCandidateSha256).toBe('03afbd92edb0c754fffb7ab95c39e3b14b001bdfc19fc261a7cfb2d32a5abfb4')
  expect(createHash('sha256').update(JSON.stringify(r,null,2)+'\n').digest('hex')).toBe(guideReview.priorCandidateSha256)
  return r
}

export function restoreDraft14<T extends TripSnapshot>(snapshot:T):T {
  const r = restoreDraft15(snapshot)
  const projection = r.days[0].timeline.find(item => item.id === 'jp27-tl-d1-projection')!
  expect(projection).toMatchObject({ optional: true, bonus: false })
  projection.bonus = true
  expect(Object.keys(routeReview.segmentCharges)).toHaveLength(2)
  for (const [id, price] of Object.entries(routeReview.segmentCharges)) {
    const flight = r.transport.find(t => t.id === id)!
    expect(flight).toMatchObject({ type: 'flight', price })
    delete flight.price
  }
  expect(r.sources.splice(-routeReview.sources.length)).toEqual(routeReview.sources)
  for (const [id, suffix] of Object.entries(routeReview.roadSuffixes)) {
    const item = r.days.flatMap(day => day.timeline).find(t => t.id === id)!
    expect(item.description!.endsWith(suffix)).toBe(true)
    item.description = item.description!.slice(0, -suffix.length)
  }
  expect(createHash('sha256').update(JSON.stringify(r,null,2)+'\n').digest('hex')).toBe('3ae7f7ce9fd9a1e5e83d65535e562d580ed051ed165a30285900306590cb5d5c')
  return r
}

export function restoreDaylightPhoto<T extends TripSnapshot>(snapshot:T):T {
  const r = restoreDraft14(snapshot)
  for (const [index, key, caption] of [
    [7, 'daio', '後備景點・大王山葵農場'],
    [6, 'takayama', '住宿城市・高山古街'],
    [1, 'shiraito', '後備景點・輕井澤白絲瀑布'],
  ] as const) {
    const base = r.images.find(image => image.id === 'jp27-image-' + key)!
    const id = base.id + '-gallery'
    expect(r.days[index].imageIds.pop()).toBe(id)
    expect(r.images.pop()).toEqual({ ...base, id, alt: caption })
  }
  for (const [id, caption, previous] of [
    ['jp27-image-shinhotaka', '新穗高雙層纜車', '新穗高纜車雪山景'],
    ['jp27-image-takayama', '高山古街', '冬季高山古街'],
  ]) {
    const image = r.images.find(entry => entry.id === id)!
    expect(image.alt).toBe(caption)
    image.alt = previous
  }
  expect(createHash('sha256').update(JSON.stringify(r,null,2)+'\n').digest('hex')).toBe('b5caff01bcd03d029f4af86e932d70938b4563caa1f4ea01128379f20bd97af7')
  expect(r.images.pop()?.id).toBe('jp27-image-matsumoto-day')
  for (const target of [r.days[1], r.places.find(place => place.id === 'jp27-place-matsumoto-castle')!]) {
    expect(target.imageIds[0]).toBe('jp27-image-matsumoto-day')
    target.imageIds[0] = 'jp27-image-matsumoto'
  }
  expect(createHash('sha256').update(JSON.stringify(r,null,2)+'\n').digest('hex')).toBe('ff459bffec70deda9b4ebdea39a35f51e6a2bd1e03b2bdc64abfac95b434cd86')
  return r
}

export function restoreJanuaryReview<T extends TripSnapshot>(snapshot:T):T {
  const r = restoreDaylightPhoto(snapshot)
  expect(navigationReview.sources).toHaveLength(7)
  expect(Object.keys(navigationReview.names)).toHaveLength(5)
  expect(r.sources.slice(-7)).toEqual(navigationReview.sources)
  r.sources.splice(-7)
  for (const [id, label] of Object.entries(navigationReview.names)) {
    const target = r.navigationTargets.find(item => item.id === id)! as {localName?:string}
    expect(target.localName).toBe(label)
    expect(navigationReview.sources).toContainEqual(expect.objectContaining({
      entity: {type: 'navigationTarget', id}, type: 'official', url: expect.stringMatching(/^https:\/\//),
    }))
    delete target.localName
  }
  const entities = [...r.days, ...r.days.flatMap(day => day.timeline), ...r.places]
  for (const {id, field, before, after} of navigationReview.edits) {
    const item = entities.find(entry => entry.id === id)!
    expect(Object.hasOwn(item, field)).toBe(true)
    expect(Reflect.get(item, field)).toEqual(after)
    // Older packets edit restored highlights in place. Keep ledger arrays independent.
    Reflect.set(item, field, structuredClone(before))
  }
  // Reconstruct draft 11 before running the existing packet chain.
  expect(navigationReview.priorCandidateSha256).toBe('fe4f2dd90a2f3cb8c182ea93e7c231b2e30718af362cb2f6e590534ce560c458')
  expect(createHash('sha256').update(JSON.stringify(r,null,2)+'\n').digest('hex')).toBe(navigationReview.priorCandidateSha256)
  return r
}

export function restoreNativeNamesPacket9<T extends TripSnapshot>(snapshot:T):T {
  expect(nativePacket.priorCandidateSha256).toBe('a7dbb7207bd2c5b29a8b87f6b03f7a39a3584eb21fc1b9ee63028b1ecbd9c67e')
  const r=restoreJanuaryReview(snapshot)
  for(const f of nativePacket.fields){
    const target=(f.kind==='transport'?r.transport:r.navigationTargets).find(e=>e.id===f.id)! as {localName?:string}
    expect(target.localName).toBe(f.localName)
    delete target.localName
  }
  const start=r.sources.length-nativePacket.sources.length-nativePacket.sourceInsertBeforeLastCount
  expect(r.sources.slice(start,start+nativePacket.sources.length)).toEqual(nativePacket.sources)
  r.sources.splice(start,nativePacket.sources.length)
  expect(createHash('sha256').update(JSON.stringify(r,null,2)+'\n').digest('hex')).toBe(nativePacket.priorCandidateSha256)
  return r
}
