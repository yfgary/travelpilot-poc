import type { TripSnapshot } from './schema/trip'
import type { Accommodation, NavigationTarget, TimelineItem, TripDay } from './itinerary'
import { dayHardCuts, resolveMaps } from './itinerary'
import { localNameOf } from './localNames'
import { calendarDate } from './tripDates'
import { activeExactDay, dayHasActiveExactTiming } from './operationalTiming'
import { hardCutInstant } from './tripInformation'
import { timelineTiming, timelineStartInstant, timelineEndInstant, timeMinutes, tripTime } from './tripTime'

export type TodayStop = { item: TimelineItem; name: string; maps: string; target?: NavigationTarget; localName?: string }
export type TodayPosition = { previous: TimelineItem | null; current: TimelineItem | null; next: TimelineItem | null; index: number }
export function selectTodayDay(snapshot: TripSnapshot, now: Date, remembered?: string | null): TripDay | undefined {
  const today = calendarDate(now, snapshot.trip.timezone)
  return activeExactDay(snapshot, now) ?? snapshot.days.find((day) => day.date === today) ?? snapshot.days.find((day) => day.id === remembered) ?? [...snapshot.days].sort((a, b) => a.dayNumber - b.dayNumber)[0]
}
export function isOperationalDay(snapshot: TripSnapshot, day: TripDay, now: Date): boolean {
  return day.date === calendarDate(now, snapshot.trip.timezone) || dayHasActiveExactTiming(snapshot, day, now)
}
type TimingContext = { date: string; timezone: string; now: Date }
export function automaticPosition(items: readonly TimelineItem[], time: number | TimingContext): TodayPosition {
  const exact = items.some((item) => timelineTiming(item))
  if (exact && typeof time === 'number') throw new Error('Exact timeline timing requires a date, timezone and instant')
  const context = typeof time === 'number' ? undefined : time
  const minute = typeof time === 'number' ? time : timeMinutes(tripTime(time.now, time.timezone))
  const clockValue = exact ? context!.now.getTime() : minute
  const timed = items.flatMap((item, index) => {
    const start = exact ? timelineStartInstant(item, context!.date, context!.timezone) : item.startTime ? timeMinutes(item.startTime) : undefined
    return start === undefined ? [] : [{ item, index, start }]
  })
  let current: typeof timed[number] | undefined, previous: typeof timed[number] | undefined
  for (const entry of timed) {
    const explicitEnd = exact ? timelineEndInstant(entry.item, context!.date, context!.timezone) : entry.item.endTime ? timeMinutes(entry.item.endTime) : undefined
    const crossing = !exact && explicitEnd !== undefined && explicitEnd < entry.start
    const end = explicitEnd === undefined ? timed.find((later) => later.index > entry.index && later.start > entry.start)?.start ?? Infinity : explicitEnd + (crossing ? 1440 : 0)
    const clock = crossing && minute < explicitEnd! ? minute + 1440 : clockValue
    if (clock >= entry.start && clock < end) current = entry
    if (clockValue >= end) previous = entry
  }
  if (current) {
    const before = timed.filter((entry) => entry.index < current!.index).at(-1)
    return { previous: before?.item ?? null, current: current.item, next: items[current.index + 1] ?? null, index: current.index }
  }
  const next = timed.find((entry) => entry.start > clockValue && (!previous || entry.index > previous.index))
  return { previous: previous?.item ?? null, current: null, next: previous ? items[previous.index + 1] ?? null : next?.item ?? null, index: previous?.index ?? -1 }
}
// A rental booking shared across legs identifies the supplier, not each destination.
// Keep explicit item targets, places and stays, even for a shared vehicle.
function legTransport(snapshot: TripSnapshot, item: TimelineItem) {
  const transport = snapshot.transport.find(entry => entry.id === item.transportId)
  if (item.type === 'travel' && transport?.type === 'car') {
    let legs = 0
    for (const day of snapshot.days) for (const other of day.timeline) {
      if (other.type === 'travel' && other.transportId === transport.id && ++legs > 1) return undefined
    }
  }
  return transport
}
export function resolveTodayStop(snapshot: TripSnapshot, item: TimelineItem): TodayStop | undefined {
  const target = snapshot.navigationTargets.find((target) => target.id === item.navigationTargetId)
  const place = snapshot.places.find((place) => place.id === item.placeId)
  const stay = snapshot.accommodations.find((stay) => stay.id === item.accommodationId)
  const transport = legTransport(snapshot, item)
  const candidates = [
    ...(target ? [{ entity: target, name: target.title, target }] : []),
    ...(place ? [{ entity: place, name: place.name }] : []),
    ...(stay ? [{ entity: stay, name: stay.name }] : []),
    ...(transport ? [{ entity: transport, name: transport.service ?? transport.provider ?? `${transport.origin} → ${transport.destination}` },
      ...transport.navigationTargetIds.flatMap((id) => { const target = snapshot.navigationTargets.find((target) => target.id === id); return target ? [{ entity: target, name: target.title, target }] : [] })] : []),
  ]
  for (const candidate of candidates) {
    const maps = resolveMaps(candidate.entity)
    if (maps) return { item, name: candidate.name, maps, localName: localNameOf(candidate.entity), target: 'target' in candidate ? candidate.target : undefined }
  }
  return undefined
}
export function resolveTodayNavigation(snapshot: TripSnapshot, item: TimelineItem): NavigationTarget | undefined {
  const explicit = snapshot.navigationTargets.find((target) => target.id === item.navigationTargetId)
  if (explicit) return explicit
  const transport = legTransport(snapshot, item)
  return transport?.navigationTargetIds.flatMap((id) => { const target = snapshot.navigationTargets.find((target) => target.id === id); return target ? [target] : [] })[0]
}
export function deriveToday(snapshot: TripSnapshot, day: TripDay, now: Date, manualId?: string | null) {
  const actualToday = isOperationalDay(snapshot, day, now)
  const manualIndex = day.timeline.findIndex((item) => item.id === manualId)
  const manual = manualIndex >= 0
  const position: TodayPosition = manual || !actualToday ? (() => {
    const index = manual ? manualIndex : 0
    return { index: day.timeline.length ? index : -1, previous: day.timeline[index - 1] ?? null, current: day.timeline[index] ?? null, next: day.timeline[index + 1] ?? null }
  })() : automaticPosition(day.timeline, { date: day.date, timezone: snapshot.trip.timezone, now })
  const activities = day.timeline.map((item) => ({ item, stop: resolveTodayStop(snapshot, item), navigation: resolveTodayNavigation(snapshot, item) }))
  // Schedule focus and the next required mapped destination are separate concepts.
  const forward = activities.slice(Math.max(0, position.current ? position.index : position.index + 1))
  const candidates = forward.flatMap((entry) => entry.stop ? [entry.stop] : [])
  const nextStop = candidates.find((stop) => !stop.item.optional && !stop.item.bonus) ?? candidates[0]
  const guidance = forward.find((entry) => entry.navigation && !entry.item.optional && !entry.item.bonus) ?? forward.find((entry) => entry.navigation)
  const hardCuts = dayHardCuts(snapshot, day).map((cut) => ({ cut, instant: hardCutInstant(cut, snapshot, day) }))
    .sort((a, b) => (a.instant ?? Infinity) - (b.instant ?? Infinity) || b.cut.priority - a.cut.priority || ['critical', 'warning', 'info'].indexOf(a.cut.severity) - ['critical', 'warning', 'info'].indexOf(b.cut.severity) || a.cut.id.localeCompare(b.cut.id))
  const stayId = day.accommodationId ?? [...day.timeline].reverse().find((item) => item.accommodationId)?.accommodationId
  const accommodation: Accommodation | undefined = snapshot.accommodations.find((stay) => stay.id === stayId)
  const finalStop = [...activities].reverse().find((entry) => entry.stop)?.stop
  const driving = [...day.timeline.flatMap((item) => item.transportId ? [item.transportId] : []), ...[...day.optionalContent, ...day.backupContent].filter((ref) => ref.type === 'transport').map((ref) => ref.id)]
    .some((id) => snapshot.transport.some((transport) => transport.id === id && transport.type === 'car'))
  return { day, actualToday, manual, position, activities, nextStop, navigation: guidance?.navigation, navigationItem: guidance?.item, hardCuts, accommodation, finalStop, driving }
}
