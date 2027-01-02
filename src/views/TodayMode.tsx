import { useMobile } from '../app/useMobile'
import { useMemo, useRef, type ReactNode } from 'react'
import { useLoadedTrip } from '../app/TripContext'
import { useTripClock } from '../app/useTripClock'
import { useTodaySession } from '../app/useTodaySession'
import { PageHeading } from '../components/PageHeading'
import { EmptyState } from '../components/ViewState'
import { TripDaySelector } from '../components/TripDaySelector'
import { ExternalLink, MapsAction } from '../components/itinerary/ContentActions'
import { TodayWeather } from '../components/weather/TodayWeather'
import { ScreenAwake } from '../components/today/ScreenAwake'
import { NativeName } from '../components/itinerary/NativeName'
import { RichText } from '../components/itinerary/RichText'
import { deriveToday, isOperationalDay, type TodayStop } from '../data/today'
import { calendarDate, formatTripDate } from '../data/tripDates'
import { timelineTiming, timelineStartInstant, timelineTimeLabel, plannedDelta, tripTime } from '../data/tripTime'
import { hardCutTime, resolveMaps, severityLabels, transportTypes, timelineTypes, type TimelineItem } from '../data/itinerary'
import { navigationTypes } from '../data/tripInformation'
import '../styles/itinerary.css'
import '../styles/today.css'

function Activity({ item, stop, label, children, compact }: { children?: ReactNode; compact?: boolean; item: TimelineItem | null; stop?: TodayStop; label: string }) {
  return <article className="today-activity" aria-label={label}><p className="today-kicker">{label}</p>{item ? <>
    <p className="today-planned-time">{timelineTimeLabel(item, 'start')}{timelineTimeLabel(item, 'end') && <> – {timelineTimeLabel(item, 'end')}</>}</p>
    <h3>{item.title}</h3>{children}<p className="today-item-type">{timelineTypes[item.type].icon} {timelineTypes[item.type].label}{item.optional && <span className="today-tag">可選</span>}{item.bonus && <span className="today-tag">Bonus</span>}</p>
    {item.description && (compact && item.description.length > 55
      ? <details key={item.id}><summary>查看詳情</summary><p>{item.description}</p></details>
      : <p>{item.description}</p>)}{item.warning && <p className="content-warning">⚠ 注意：{item.warning}</p>}
    {stop && <MapsAction entity={{ mapURL: stop.maps }} name={stop.name} />}
  </> : <p className="muted">{label === '上一項' ? '未有上一項' : label === '下一項' ? '未有下一項' : '目前沒有可確定的計劃活動；可手動選擇焦點。'}</p>}{!item && children}</article>
}
export function TodayMode() {
  const { snapshot, selectedDay, chooseDay } = useLoadedTrip()
  const mobile = useMobile()
  const progressCard = useRef<HTMLElement>(null)
  const now = useTripClock(), minute = Math.floor(now.getTime() / 60000)
  const { dayId, selectDay, progress, focusItem } = useTodaySession(snapshot, now, selectedDay)
  const day = snapshot.days.find((day) => day.id === dayId)
  const positionTime = day?.timeline.some((item) => timelineTiming(item)) ? now.getTime() : minute * 60000
  const model = useMemo(() => day ? deriveToday(snapshot, day, new Date(positionTime), progress[day.id]) : undefined, [snapshot, day, positionTime, progress])
  const days = useMemo(() => [...snapshot.days].sort((a, b) => a.dayNumber - b.dayNumber), [snapshot.days])
  const date = calendarDate(now, snapshot.trip.timezone)
  const clock = <div className="today-clock" aria-live="off"><p>旅程當地時間 · {snapshot.trip.timezone}</p><time dateTime={now.toISOString()}><span>{formatTripDate(date)}</span><strong>{tripTime(now, snapshot.trip.timezone, true)}</strong></time></div>
  if (!model || !day) return <div className="today-page" data-testid="today-mode"><section className="today-card"><PageHeading title="今日模式" />{clock}</section><EmptyState title="未有行程" description="此旅程尚未加入每日行程。" /><ScreenAwake /></div>
  const { actualToday, manual, position, nextStop, navigation, navigationItem, accommodation, finalStop } = model
  const sameTarget = navigation && navigation.id === nextStop?.target?.id
  const travel = day.timeline.filter(item => item.type === 'travel' && !item.optional && !item.bonus)
  const transportRow = (item: TimelineItem) => {
    const mode = snapshot.transport.find(entry => entry.id === item.transportId)?.type
    return <li key={item.id}>
      <strong>{timelineTimeLabel(item, 'start')}</strong>
      <span>{mode && <b>{transportTypes[mode]}</b>}{item.title}</span>
    </li>
  }
  const focusLabel = !actualToday ? '預覽焦點' : manual ? '手動焦點' : '目前（按計劃時間）'
  const activityStop = (item: TimelineItem | null) => model.activities.find((entry) => entry.item.id === item?.id)?.stop
  const planItem = position.current && timelineStartInstant(position.current, day.date, snapshot.trip.timezone) !== undefined ? position.current : position.next
  const planInstant = planItem ? timelineStartInstant(planItem, day.date, snapshot.trip.timezone) : undefined
  const nextStart = actualToday && !manual && position.next
    ? timelineStartInstant(position.next, day.date, snapshot.trip.timezone) : undefined
  const remaining = nextStart === undefined ? 0 : Math.ceil((nextStart - now.getTime()) / 60000)
  const end = position.index >= 0 && !position.next && day.timeline.length > 0
  const controls = <div className="today-controls" role="group" aria-label="行程進度控制">
        <button className="itinerary-action" disabled={position.index <= 0} onClick={() => move(-1)}>← 上一項</button>
        {(!mobile || actualToday) && <button className="itinerary-action" aria-pressed={actualToday && !manual} disabled={!actualToday} onClick={() => focusItem(day.id, null)}>按時間自動</button>}
        <button className="itinerary-action today-advance" aria-label="已到達／下一項 →" disabled={!day.timeline.length || position.index >= day.timeline.length - 1} onClick={() => move(1)}>{mobile ? '下一項 →' : '已到達／下一項 →'}</button>
      </div>
  function move(direction: number) {
    const index = Math.max(0, Math.min(day!.timeline.length - 1, position.index + direction))
    if (day!.timeline[index]) focusItem(day!.id, day!.timeline[index].id)
    if (mobile) requestAnimationFrame(() => progressCard.current?.scrollIntoView({ block: 'start' }))
  }
  return <div className="today-page" data-testid="today-mode" data-selected-day={day.id} data-progress-mode={!actualToday ? 'preview' : manual ? 'manual' : 'auto'}>
    <TripDaySelector label="今日模式行程日期" days={days} selected={day.id}
      select={id => { chooseDay(id); selectDay(id) }} isToday={entry => isOperationalDay(snapshot, entry, now)} />
    <section className="today-card today-intro"><div><PageHeading title="今日模式" description="隨手查閱計劃、導航與重要時間。" /><p className="today-mode-label" aria-live="polite">{!actualToday ? `預覽模式${manual ? ' · 手動進度' : ''}` : manual ? '手動進度' : '今日 · 按時間自動'}</p></div>{clock}
      {!actualToday && <p className="today-preview-note">預覽其他日子時，只顯示計劃行程，進度不會自動更新。</p>}
    </section>
    {model.driving && <p className="today-driving">駕駛期間請由乘客操作；司機要操作手機請先安全停車。</p>}
    {(nextStop || navigation || model.hardCuts.length > 0) && <div className="today-route">
      {(nextStop || navigation) && <section className="today-card today-next-stop" aria-label={nextStop ? '主要導航目的地' : '泊車／入口等導航補充'}>
        {nextStop && <>
          <p className="today-kicker">{!actualToday ? '預覽 · 導航地點' : nextStop.item.id === position.current?.id ? '目前計劃目的地' : '下一站 · 計劃目的地'}</p>
          {nextStop.target && <p className="today-place-type">{navigationTypes[nextStop.target.type]}</p>}
          <p className="today-planned-time">計劃開始 · {timelineTimeLabel(nextStop.item, 'start')}</p><h2>{nextStop.name}</h2>{nextStop.localName && <p className="entity-native-name" data-testid="native-name">{nextStop.localName}</p>}<p>{nextStop.item.title}</p>
          {(nextStop.item.optional || nextStop.item.bonus) && <p className="today-tag">可選{nextStop.item.bonus && '／Bonus'}</p>}
          <ExternalLink href={nextStop.maps} label={`Google Maps：主要目的地 ${nextStop.name}`}>↗ Google Maps · {nextStop.target?.type === 'parking' ? '查看泊車位置' : '查看地點'}</ExternalLink>
          <p className="today-note">Maps 為外部操作；離線可用程度視乎裝置、網絡及離線地圖設定。</p>
        </>}
        {navigation && <div className="today-navigation"><h2>泊車／入口等導航補充</h2>
          {!sameTarget && <>
            <p className="today-place-type">{navigationTypes[navigation.type]}</p>
            {navigationItem && <p className="today-kicker">{timelineTimeLabel(navigationItem, 'start')} · {navigationItem.title}{(navigationItem.optional || navigationItem.bonus) && '（可選）'}</p>}
            <h3>{navigation.title}</h3><NativeName entity={navigation} />
          </>}
          {navigation.description && <p>{navigation.description}</p>}{navigation.warning && <p className="content-warning">⚠ 注意：{navigation.warning}</p>}
          {!sameTarget && <ExternalLink href={resolveMaps(navigation)} label={`Google Maps：${navigation.title}`}>↗ Google Maps · {navigationTypes[navigation.type]}</ExternalLink>}
        </div>}
      </section>}
      {model.hardCuts.length > 0 && <section className="today-card today-hard-cuts" aria-label="行程日 Hard Cut"><h2>重要時間 · Hard Cut</h2>{model.hardCuts.map(({ cut, instant }) => {
        const delta = instant === undefined ? undefined : (instant - now.getTime()) / 60000
        return <article key={cut.id} data-upcoming={actualToday && delta !== undefined && delta >= 0 && delta <= 30 || undefined} className={`today-hard-cut severity-${cut.severity}`} data-cut-id={cut.id}><p className="today-kicker">⏰ {hardCutTime(cut, snapshot.trip.timezone)} · {severityLabels[cut.severity]}</p><h3>{cut.title}</h3><p>{cut.description}</p>
          {actualToday && delta !== undefined && <p className="today-cut-state">{delta < 0 ? '原定時間已過' : delta === 0 ? '正值原定時間' : '距原定時間 ' + Math.ceil(delta) + ' 分鐘'}</p>}
        </article>
      })}</section>}
    </div>}
    <section className="today-card today-day-summary"><p className="today-kicker">D{day.dayNumber} · <time dateTime={day.date}>{formatTripDate(day.date)}</time></p><h2>{day.title}</h2><p>{day.routeSummary}</p>
      {travel.length > 0 && <section className="today-travel" aria-label="交通時間表">
        <h3>交通安排 · 計劃開始時間</h3>
        <ol>{travel.slice(0, 2).map(transportRow)}</ol>
        {travel.length > 2 && <details key={day.id}><summary>其餘 {travel.length - 2} 項交通安排</summary>
          <ol start={3}>{travel.slice(2).map(transportRow)}</ol>
        </details>}
      </section>}
      {day.highlights.length > 0 && <><h3>行程重點</h3><ul className="today-highlights">{day.highlights.map((highlight, i) => <li key={i}>✦ {highlight}</li>)}</ul></>}
      {(day.warnings.length > 0 || day.constraints.length > 0) && <h3>注意事項</h3>}
      {day.warnings.map((warning, i) => <p className="content-warning" key={`warning-${i}`}>⚠ 注意：{warning}</p>)}{day.constraints.map((constraint, i) => <p className="content-warning" key={`constraint-${i}`}>⚑ 限制：{constraint}</p>)}
    </section>
    <section ref={progressCard} className="today-card today-progress" aria-label="行程進度">
      <div className="today-position"><div className="today-current" aria-live="polite">
        {mobile && position.index >= 0 && <span className="progress-count">{position.index + 1} / {day.timeline.length}</span>}
        <Activity compact={mobile} item={position.current} stop={activityStop(position.current)} label={focusLabel}>{mobile && controls}
          {position.next && remaining > 0 && <p className="today-next-countdown" aria-live="off">下一項預計於 {remaining} 分鐘後開始 · {timelineTimeLabel(position.next, 'start')}</p>}
        </Activity>
      </div><div className="today-neighbours">{mobile ? <>
          <details key={position.previous?.id ?? 'none'}><summary>上一項</summary><Activity item={position.previous} stop={activityStop(position.previous)} label="上一項" /></details>
          <article className="today-activity" aria-label="下一項"><p className="today-kicker">下一項</p>
            {position.next ? <h3>{timelineTimeLabel(position.next, 'start')} · {position.next.title}</h3> : <p>未有下一項</p>}
          </article>
        </> : <><Activity item={position.previous} stop={activityStop(position.previous)} label="上一項" /><Activity item={position.next} stop={activityStop(position.next)} label="下一項" /></>}</div></div>
      {actualToday && planInstant !== undefined && <p className="today-delta">{plannedDelta(planInstant, positionTime)}</p>}
      {end && <p className="today-end" aria-live="polite">{actualToday ? '今日主要行程已到最後一項' : '此行程日已到最後一項'}</p>}
      {!mobile && controls}<p className="today-note">按計劃時間顯示，並非 GPS 定位或自動到達偵測。手動焦點只儲存於此裝置的瀏覽器工作階段。</p>
    </section>
    <div className="today-operational-grid">
      <TodayWeather day={day} actualToday={actualToday} now={now.getTime()} />
      {(accommodation || finalStop) && <section className="today-card today-final" aria-label="住宿及終點"><h2>{accommodation ? (actualToday ? '今日住宿／終點' : '所選日住宿／終點') : (actualToday ? '今日終點' : '所選日終點')}</h2><h3>{accommodation?.name ?? finalStop?.name}</h3>{accommodation ? <NativeName entity={accommodation} /> : finalStop?.localName && <p className="entity-native-name" data-testid="native-name">{finalStop.localName}</p>}
        {accommodation ? <>{accommodation.checkIn && <p>入住時間：{accommodation.checkIn}</p>}{accommodation.address && <p>{accommodation.address}</p>}<MapsAction entity={accommodation} name={accommodation.name} /></> : finalStop && <MapsAction entity={{ mapURL: finalStop.maps }} name={finalStop.name} />}
      </section>}
    </div>
    <section className="today-card today-activities" aria-label="當日活動"><h2>當日活動</h2>{model.activities.length ? <ol>{model.activities.map(({ item, stop }) => {
      const label = item.id === position.current?.id ? focusLabel : item.id === position.next?.id ? '下一項' : item.id === position.previous?.id ? '上一項' : undefined
      return <li key={item.id} data-item-id={item.id} data-exact-timing={timelineTiming(item) ? true : undefined} data-position={label ?? ''} aria-current={item.id === position.current?.id ? 'step' : undefined}>
        <div className="today-row-time">{timelineTimeLabel(item, 'start')}{timelineTimeLabel(item, 'end') && <span> – {timelineTimeLabel(item, 'end')}</span>}</div><div><h3>{item.title}</h3><p className="today-item-type">{timelineTypes[item.type].icon} {timelineTypes[item.type].label}{label && <span className="today-tag">{label}</span>}{item.optional && <span className="today-tag">可選</span>}{item.bonus && <span className="today-tag">Bonus</span>}</p>{item.description && <RichText value={item.description} />}{item.warning && <p className="content-warning">⚠ 注意：{item.warning}</p>}{stop && <MapsAction entity={{ mapURL: stop.maps }} name={stop.name} />}</div>
      </li>
    })}</ol> : <p>此行程日未有活動。</p>}</section>
    <ScreenAwake />
  </div>
}
