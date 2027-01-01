import { useState } from 'react'
import { useLoadedTrip } from '../../app/TripContext'
import { getLiveCamDayIds, resolveCamera, type LiveCamera } from '../../data/liveCams'
import { ExternalLink } from '../itinerary/ContentActions'
import { CameraMedia } from './CameraCard'

export function CameraDirectory({ sources, dayId }: { sources: LiveCamera[]; dayId?: string }) {
  const { snapshot } = useLoadedTrip()
  const [selected, select] = useState<string>()
  const [kind, setKind] = useState('all')
  const [query, setQuery] = useState('')
  const matching = sources.filter(cam => (!dayId || getLiveCamDayIds(cam).includes(dayId))
    && cam.label.toLowerCase().includes(query.trim().toLowerCase()))
  const visible = matching.filter(cam => kind === 'all' || cam.sourceType === kind)
  return <section className="camera-directory" aria-label="按需載入影像">
    <div className="camera-tools">
      <input type="search" aria-label="搜尋鏡頭" placeholder="搜尋地點或道路" value={query}
        onChange={event => { select(undefined); setQuery(event.target.value) }} />
      <div role="group" aria-label="影像類型">
        {([['all','全部'],['embed','影片'],['image','圖片'],['external','外部']] as const).map(([key, label]) =>
          <button key={key} className="itinerary-action" aria-pressed={kind === key}
            onClick={() => { select(undefined); setKind(key) }}>
            {label} {key === 'all' ? matching.length : matching.filter(cam => cam.sourceType === key).length}
          </button>)}
      </div>
    </div>
    <p className="camera-note">撳地點先會連接第三方來源。日期只供行程參考，請核對畫面時間及位置。來源可能停播或限制嵌入。</p>
    {!visible.length && <p role="status">未有符合條件嘅影像，試下揀其他日期或清除搜尋。</p>}
    {visible.map(cam => {
      const item = resolveCamera(snapshot, cam)
      const open = selected === cam.id
      return <div className="camera-choice" key={cam.id}>
        <button type="button" aria-expanded={open} onClick={() => select(open ? undefined : cam.id)}>
          <span>{cam.sourceType === 'image' ? '圖片' : cam.sourceType === 'external' ? '外部' : '影片'}</span>
          <strong>{cam.label}<small>{item.days.map(day => 'D' + day.dayNumber).join(' · ')}</small></strong>
          <span aria-hidden="true">{open ? '−' : '＋'}</span>
        </button>
        {open && <div className="camera-viewer">
          <ExternalLink href={cam.officialURL ?? cam.sourceURL}>開啟{item.sourceLabel}來源 ↗</ExternalLink>
          {cam.sourceType === 'image' && cam.officialURL && cam.officialURL !== cam.sourceURL &&
            <ExternalLink href={cam.sourceURL} label={`直接開啟原圖：${cam.label}`}>直接開啟原圖 ↗</ExternalLink>}
          {cam.statusURL && cam.statusURL !== cam.officialURL && cam.statusURL !== cam.sourceURL &&
            <ExternalLink href={cam.statusURL}>{cam.sourceType === 'image' ? '備用資訊' : '官方網站'} ↗</ExternalLink>}
          {item.description && <p className="camera-note">{item.description}</p>}
          {cam.sourceType !== 'external' && <CameraMedia item={item} requested timeZone={snapshot.trip.timezone} />}
        </div>}
      </div>
    })}
  </section>
}
