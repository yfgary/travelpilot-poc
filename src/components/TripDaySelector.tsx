import { useLayoutEffect, useRef } from 'react'
import type { TripDay } from '../data/itinerary'
import { ContentNavigation } from './ContentNavigation'

type Props = {
  days: TripDay[]
  selected?: string
  label: string
  isToday: (day: TripDay) => boolean
  controls?: (id: string) => string
  select: (id: string) => void
  clear?: () => void
}

export function TripDaySelector({ days, selected, label, isToday, controls, select, clear }: Props) {
  const active = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    const button = active.current
    const nav = button?.parentElement
    if (!button || !nav) return
    // Only move the horizontal strip, never the enclosing page.
    const center = () => { nav.scrollLeft = button.offsetLeft + (button.offsetWidth - nav.clientWidth) / 2 }
    center()
    const observer = new ResizeObserver(center)
    observer.observe(nav)
    return () => observer.disconnect()
  }, [selected])
  return <ContentNavigation label={label} className="day-jump trip-days">
    {clear && <button ref={!selected ? active : null} className="itinerary-action all-days" aria-pressed={!selected} onClick={clear}><span className="day-jump-number">全部</span></button>}
    {days.map(day => {
      const today = isToday(day)
      const name = 'D' + day.dayNumber + (today ? ' · 今日' : '')
      return <button key={day.id} ref={day.id === selected ? active : null} className="itinerary-action"
        title={day.title} aria-controls={controls?.(day.id)} aria-pressed={day.id === selected}
        aria-label={controls ? '跳至 DAY ' + day.dayNumber : name} aria-description={day.title}
        onClick={() => select(day.id)}>
        <span className="day-jump-number">D{day.dayNumber}{today && ' · 今日'}</span>
        <span className="day-jump-destination">{day.title}</span>
      </button>
    })}
  </ContentNavigation>
}
