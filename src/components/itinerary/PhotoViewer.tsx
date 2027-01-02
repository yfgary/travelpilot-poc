import { useEffect, useRef, useState } from 'react'
import type { resolveContentImage } from '../../data/images'

type Photo = NonNullable<ReturnType<typeof resolveContentImage>>

export function PhotoViewer({ photos, initial, close }: { photos: Photo[]; initial: string; close: () => void }) {
  const [selected, setSelected] = useState(initial)
  const dialog = useRef<HTMLDialogElement>(null)
  const touch = useRef<[number, number] | null>(null)
  const index = Math.max(0, photos.findIndex(p => p.id === selected))
  const photo = photos[index]
  const move = (delta: number) => setSelected(photos[(index + delta + photos.length) % photos.length].id)
  useEffect(() => {
    const el = dialog.current!
    const trigger = document.activeElement
    el.showModal()
    return () => {
      el.close()
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true })
    }
  }, [])
  return <dialog className="photo-viewer" ref={dialog} aria-label="放大相片"
    onCancel={event => { event.preventDefault(); close() }}
    onKeyDown={event => {
      if (event.key === 'ArrowLeft') move(-1)
      if (event.key === 'ArrowRight') move(1)
    }}>
    <header><span aria-live="polite">{index + 1} / {photos.length} · {photo.alt}</span>
      <button autoFocus className="itinerary-action" onClick={close} aria-label="關閉相片">×</button></header>
    <img src={photo.url} alt={photo.alt} onTouchStart={e => {
      touch.current = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null
    }} onTouchEnd={e => {
      const start = touch.current
      touch.current = null
      if (!start || !e.changedTouches.length) return
      const dx = e.changedTouches[0].clientX - start[0]
      if (Math.abs(dx) > Math.max(45, Math.abs(e.changedTouches[0].clientY - start[1]))) move(dx > 0 ? -1 : 1)
    }} />
    {photos.length > 1 && <div className="photo-buttons">
      <button className="itinerary-action" onClick={() => move(-1)}>← 上一張</button>
      <button className="itinerary-action" onClick={() => move(1)}>下一張 →</button>
    </div>}
    <footer>{[photo.attribution, photo.licenseNote].filter(Boolean).join(' · ')}
      {photo.sourceURL && <a href={photo.sourceURL} target="_blank" rel="noopener noreferrer">圖片來源 ↗</a>}
    </footer>
  </dialog>
}
