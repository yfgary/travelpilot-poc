import { CameraDirectory } from '../components/liveCam/CameraDirectory'
import { useMemo, useState } from 'react'
import { validateTripSnapshot, type TripSnapshot } from '../data/schema/trip'
import { useLoadedTrip } from '../app/TripContext'
import { PageHeading } from '../components/PageHeading'
import { EmptyState } from '../components/ViewState'
import { WeatherPanel } from '../components/weather/WeatherPanel'
import { ContentNavigation } from '../components/ContentNavigation'
import { CameraCard } from '../components/liveCam/CameraCard'
import { cameraFilterDays, groupLiveCams } from '../data/liveCams'
import { calendarDate } from '../data/tripDates'
import '../styles/itinerary.css'
import '../styles/liveCam.css'

// Only the public camera directory is shared. Leave the loaded trip and its cache untouched.
const catalogues = Object.values(import.meta.glob<{tripId: string; sources: unknown[]}>(
  '../../catalogues/*.json', { eager: true, import: 'default' },
))

function directoryFor(snapshot: TripSnapshot) {
  const entry = catalogues.find(c => c.tripId === snapshot.trip.id)
  if (!entry || !Array.isArray(entry.sources)) return
  const checked = validateTripSnapshot({ ...snapshot, liveCams: [...snapshot.liveCams, ...entry.sources] })
  if (checked.valid) return checked.snapshot.liveCams.slice(snapshot.liveCams.length)
}

export function LiveCam() {
  const { snapshot, onDemandCameras: provided } = useLoadedTrip()
  const onDemandCameras = useMemo(() => provided ?? directoryFor(snapshot), [provided, snapshot])
  const [dayId, setDayId] = useState<string | undefined>()
  const days = useMemo(() => cameraFilterDays(onDemandCameras?.length
    ? { ...snapshot, liveCams: [...snapshot.liveCams, ...onDemandCameras] } as typeof snapshot
    : snapshot), [snapshot, onDemandCameras])
  const allGroups = useMemo(() => groupLiveCams(snapshot), [snapshot])
  const groups = useMemo(() => dayId ? groupLiveCams(snapshot, dayId) : allGroups, [snapshot, dayId, allGroups])
  const sourceCount = allGroups.reduce((count, group) => count + group.cameras.length, 0)
  const today = calendarDate(new Date(), snapshot.trip.timezone)
  return <div className="live-cam-page" data-testid="live-cam">
    <section className="panel"><PageHeading title="Live Cam" description="按地區與行程日期查閱畫面及來源；天氣預測、即時畫面與官方狀態應分開確認。" />
      <p className="camera-note">共 {sourceCount} 個鏡頭來源{onDemandCameras?.length ? `，另有 ${onDemandCameras.length} 個可選影像來源` : null} · 狀態連結只供查閱，不代表服務或道路正在運作。</p>
      {sourceCount < snapshot.liveCams.length && <p className="camera-note">相同來源已合併，保留全部行程日期及相關場所。</p>}
    </section>
    {!onDemandCameras?.length && <WeatherPanel />}
    {!snapshot.liveCams.length && !onDemandCameras?.length ? <EmptyState title="此旅程未設定 Live Cam" description="此旅程未有鏡頭來源，仍可參考上方天氣資料。" /> : <>
      <ContentNavigation label="Live Cam 行程日期"><button className="itinerary-action" aria-pressed={!dayId} onClick={() => setDayId(undefined)}>全部</button>{days.map((day) => <button key={day.id} className="itinerary-action" aria-pressed={dayId === day.id} onClick={() => setDayId(day.id)} title={day.title}>D{day.dayNumber}{day.date === today && <> · 今日</>}</button>)}</ContentNavigation>
      {onDemandCameras?.length ? <CameraDirectory key={JSON.stringify([snapshot.trip.id, dayId])} sources={onDemandCameras} dayId={dayId} /> : null}
      {onDemandCameras?.length && groups.length ? <h2>官方頁面及路況</h2> : null}
      {groups.map((group) => {
        const subgroups = [...new Set(group.cameras.map((item) => item.cam.group))]
        return <section className="camera-region" key={group.id} aria-labelledby={`camera-region-${group.id}`}>
          <div className="camera-region-heading"><h2 id={`camera-region-${group.id}`}>{group.label}</h2><span>{group.cameras.length} 個鏡頭</span></div>
          {subgroups.map((subgroup) => <div className="camera-subgroup" key={subgroup ?? ''}>{subgroup && <h3>{subgroup}</h3>}<div className="camera-grid">{group.cameras.filter((item) => item.cam.group === subgroup).map((item) => <CameraCard key={item.cam.id} item={item} />)}</div></div>)}
        </section>
      })}
    </>}
    {onDemandCameras?.length ? <WeatherPanel /> : null}
  </div>
}
