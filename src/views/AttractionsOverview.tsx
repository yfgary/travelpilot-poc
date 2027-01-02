import { localNameOf } from '../data/localNames'
import { placeTypes } from '../data/itinerary'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLoadedTrip } from '../app/TripContext'
import { PageHeading } from '../components/PageHeading'
import { EmptyState } from '../components/ViewState'
import { ContentNavigation } from '../components/ContentNavigation'
import { AttractionCard } from '../components/attractions/AttractionCard'
import { PlaceDetail } from '../components/itinerary/PlaceDetail'
import { derivePlaceUsage, groupPlaceUsage, placeUsageCounts, usageLabels, type PlaceStatus } from '../data/attractions'
import '../styles/itinerary.css'
import '../styles/attractions.css'

export function AttractionsOverview() {
  const { snapshot } = useLoadedTrip()
  const usage = useMemo(() => derivePlaceUsage(snapshot), [snapshot])
  const [query, setQuery] = useState('')
  const [kind, setKind] = useState('')
  const kinds = [...new Set(usage.map(({ place }) => place.type))]
  const term = query.trim().normalize('NFKC').toLowerCase()
  const [filter, setFilter] = useState<PlaceStatus | 'all'>('all')
  const [placeId, setPlaceId] = useState<string | null>(null)
  const [dayId, setDayId] = useState<string | null>(null)
  const selectorRef = useRef<HTMLDivElement>(null)
  const place = snapshot.places.find((place) => place.id === placeId)
  const availableDays = useMemo(() => {
    const ids = new Set(usage.flatMap((entry) => entry.days.map((day) => day.id)))
    return [...snapshot.days].filter((day) => ids.has(day.id)).sort((a, b) => a.dayNumber - b.dayNumber)
  }, [snapshot.days, usage])
  const matches = usage.flatMap(entry => {
    const { place } = entry
    if (kind && place.type !== kind) return []
    const region = snapshot.regions.find(r => r.id === place.regionId)
    if (term && ![place.name, localNameOf(place), region?.name, region?.label]
      .some(value => value?.normalize('NFKC').toLowerCase().includes(term))) return []
    const occurrences = entry.occurrences.filter(item => !dayId || item.day.id === dayId)
    return occurrences.length ? [{ ...entry, statuses: [...new Set(occurrences.map(item => item.status))] }] : []
  })
  const counts = placeUsageCounts(matches)
  const selectedUsage = matches.filter(entry => filter === 'all' || entry.statuses.includes(filter))
  function reset() {
    setQuery('')
    setKind('')
    setDayId(null)
    setFilter('all')
  }
  const groups = groupPlaceUsage(snapshot, selectedUsage, 'all')
  useEffect(() => {
    const node = selectorRef.current, page = node?.closest<HTMLElement>('.attractions-page')
    if (!node || !page) return
    const measure = () => page.style.setProperty('--tp-attraction-selectors-height', `${Math.ceil(node.getBoundingClientRect().height)}px`)
    measure()
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure)
    observer?.observe(node)
    window.addEventListener('resize', measure)
    return () => { observer?.disconnect(); window.removeEventListener('resize', measure); page.style.removeProperty('--tp-attraction-selectors-height') }
  }, [])
  function jump(id: string) {
    const heading = document.getElementById(`attraction-region-${id}`)
    heading?.focus({ preventScroll: true }); heading?.scrollIntoView({ block: 'start' })
  }
  return <div className="attractions-page" data-testid="attractions-overview">
    <section className="panel"><PageHeading title="景點總覽" description="按日子、地區或類型查找景點。" />
      {usage.length > 0 && <div className="attraction-search">
        <input type="search" aria-label="搜尋景點或地區" placeholder="搜尋名稱、當地名或地區" value={query} onChange={event => setQuery(event.target.value)} />
        {kinds.length > 1 && <select aria-label="景點類型" value={kind} onChange={event => setKind(event.target.value)}>
          <option value="">全部類型</option>
          {kinds.map(type => <option key={type} value={type}>{placeTypes[type]}</option>)}
        </select>}
        <button className="itinerary-action" disabled={!query && !kind && !dayId && filter === 'all'} onClick={reset}>重設篩選</button>
      </div>}
      <p className="attraction-count" aria-live="polite" aria-atomic="true">顯示 {selectedUsage.length} / {usage.length} 個景點 · 同一景點可屬多個分類</p>
      <div className="attraction-filters" role="group" aria-label="景點行程分類">{(['all', 'main', 'optional', 'backup'] as const).map((value) => <button className="itinerary-action" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value === 'all' ? '全部' : usageLabels[value]} {counts[value]}</button>)}</div>
    </section>
    {availableDays.length > 0 && <div ref={selectorRef} className="attraction-sticky-selectors" data-testid="attraction-sticky-selectors">
      <ContentNavigation label="景點日期"><button className="itinerary-action" aria-pressed={dayId === null} onClick={() => setDayId(null)}>全部日子</button>
        {availableDays.map((day) => <button className="itinerary-action" key={day.id} aria-pressed={dayId === day.id} title={day.title} onClick={() => setDayId(day.id)}>D{day.dayNumber} · {day.title}</button>)}
      </ContentNavigation>
      {groups.length > 0 && <ContentNavigation label="景點地區">{groups.map((group) => <button className="itinerary-action" key={group.id} aria-controls={`attraction-region-${group.id}`} onClick={() => jump(group.id)}>{group.label} · {group.places.length}</button>)}</ContentNavigation>}
    </div>}
    {groups.map((group) => <section className="attraction-region" key={group.id} aria-labelledby={`attraction-region-${group.id}`}>
      <div className="attraction-region-heading"><h2 id={`attraction-region-${group.id}`} tabIndex={-1}>{group.label}</h2><span>{group.places.length} 個景點</span></div>
      <div className="attraction-grid">{group.places.map((item) => <AttractionCard key={item.place.id} usage={item} snapshot={snapshot} onDetail={setPlaceId} />)}</div>
    </section>)}
    {!groups.length && <EmptyState title={usage.length ? '此分類未有景點' : '未有行程景點'} description={usage.length ? '請更改搜尋字眼或重設篩選。' : '加入行程的景點會在這裡按地區整理。'} />}
    {place && <PlaceDetail key={place.id} place={place} sources={snapshot.sources} onClose={() => setPlaceId(null)} />}
  </div>
}
