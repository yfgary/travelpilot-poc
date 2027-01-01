import type { TripSnapshot } from '../../data/schema/trip'
import type { TimelineItem } from '../../data/itinerary'
import { formatDuration, resolveMaps, timelineTypes } from '../../data/itinerary'
import { resolveTodayStop } from '../../data/today'
import { timelineTiming, timelineTimeLabel } from '../../data/tripTime'
import { AccommodationCard, HardCutCard, NavigationCard, PlaceCard, TransportCard } from './EntityCards'
import { MapsAction } from './ContentActions'
import { NativeName } from './NativeName'

export function Timeline({ items, snapshot, onDetail, summaryStayId }: { summaryStayId?: string; items: TimelineItem[]; snapshot: TripSnapshot; onDetail: (id: string) => void }) {
  if (!items.length) return null
  const uses = new Map<string, number>()
  for (const day of snapshot.days) for (const leg of day.timeline) {
    if (leg.type === 'travel' && leg.transportId) uses.set(leg.transportId, (uses.get(leg.transportId) ?? 0) + 1)
  }
  const shownCars = new Set<string>()
  return <section className="day-timeline" aria-label="當日時間軸"><h3>當日行程</h3><ol className="timeline-list">
    {items.map((item) => {
      const stop = resolveTodayStop(snapshot, item)
      const place = snapshot.places.find((p) => p.id === item.placeId)
      const stay = snapshot.accommodations.find((s) => s.id === item.accommodationId)
      const transport = snapshot.transport.find((t) => t.id === item.transportId)
      const sharedCar = item.type === 'travel' && transport?.type === 'car' && (uses.get(transport.id) ?? 0) > 1
      const firstUse = sharedCar && !shownCars.has(transport.id)
      if (firstUse) shownCars.add(transport.id)
      const target = snapshot.navigationTargets.find((t) => t.id === item.navigationTargetId)
      const cut = snapshot.hardCuts.find((c) => c.id === item.hardCutId)
      const meta = timelineTypes[item.type], timing = timelineTiming(item)
      return <li key={item.id} className="timeline-row" data-item-id={item.id} data-item-type={item.type} data-exact-timing={timing ? true : undefined}>
        <div className="timeline-time">{timing ? <>
          <time dateTime={timing.start.dateTime}>{timelineTimeLabel(item, 'start')}</time><span aria-hidden="true"> → </span>
          <time dateTime={timing.end.dateTime}>{timelineTimeLabel(item, 'end')}</time>
        </> : <>{item.startTime && <time>{item.startTime}</time>}{item.startTime && item.endTime && <span aria-hidden="true"> – </span>}{item.endTime && <time>{item.endTime}</time>}</>}</div>
        <div className={`timeline-event${cut ? ' has-hard-cut' : ''}`}>
          <div className="timeline-heading">
            <h4 className="entity-inline-title timeline-title"><span>{item.title}</span>{stop && <MapsAction entity={{ mapURL: stop.maps }} name={stop.name} />}</h4>
            <div className="timeline-badges"><span>{meta.icon} {meta.label}</span>
              {item.durationMinutes !== undefined && <span>◷ {formatDuration(item.durationMinutes)}</span>}
              {(item.optional || item.bonus) && <span className="optional-badge">{item.bonus ? '可選／Bonus' : '可選'}</span>}</div>
          </div>
          {stay && stay.id === summaryStayId && <NativeName entity={stay} />}
          {item.description && <p>{item.description}</p>}
          {item.warning && <p className="content-warning">⚠ 注意：{item.warning}</p>}
          {cut && <HardCutCard cut={cut} snapshot={snapshot} />}
          {place && <PlaceCard showMap={resolveMaps(place) !== stop?.maps} place={place} onDetail={onDetail} />}
          {transport && !sharedCar && <TransportCard showMap={false} transport={transport} snapshot={snapshot} />}
          {transport && firstUse && <>
            {transport.warnings.map((warning, i) => <p className="content-warning" key={i}>⚠ 注意：{warning}</p>)}
            <details className="shared-car-details">
              <summary>用車資料及費用{transport.provider && ` · ${transport.provider}`}</summary>
              <TransportCard showMap={false} transport={{ ...transport, warnings: [] }} snapshot={snapshot} />
            </details>
          </>}
          {stay && stay.id !== summaryStayId && <AccommodationCard showMap={resolveMaps(stay) !== stop?.maps} stay={stay} compact />}
          {target && <NavigationCard showMap={resolveMaps(target) !== stop?.maps} target={target} />}
        </div>
      </li>
    })}
  </ol></section>
}
