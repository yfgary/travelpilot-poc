import { useEffect, useState } from 'react'
import { useMobile } from '../app/useMobile'
import { NavLink, useLocation } from 'react-router-dom'
import { useAppBack } from '../app/NavigationHistory'
import { branding } from '../app/metadata'
import { PageNavigation } from './PageNavigation'

export function AppHeader() {
  const back = useAppBack()
  const location = useLocation()
  const mobile = useMobile()
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    setCompact(false)
    const main = document.getElementById('main-content')
    if (!mobile || !main || !location.pathname.startsWith('/trip/')) return
    // Focus, accordion jumps and automatic progress scrolling must not hide app navigation.
    let touchY = 0
    const move = (delta: number) => {
      if (delta < 0) setCompact(false)
      else if (main.scrollTop + delta > 120 && main.scrollHeight > main.clientHeight + 120) setCompact(true)
    }
    const start = (event: TouchEvent) => { touchY = event.touches[0].clientY }
    const swipe = (event: TouchEvent) => {
      if (event.touches.length !== 1) return
      const y = event.touches[0].clientY
      if (Math.abs(touchY - y) < 12) return
      move(touchY - y)
      touchY = y
    }
    const wheel = (event: WheelEvent) => {
      if (!event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) move(event.deltaY)
    }
    const revealAtTop = () => { if (main.scrollTop < 40) setCompact(false) }
    const controller = new AbortController()
    const options = { passive: true, signal: controller.signal }
    main.addEventListener('touchstart', start, options)
    main.addEventListener('touchmove', swipe, options)
    main.addEventListener('wheel', wheel, options)
    main.addEventListener('scroll', revealAtTop, options)
    return () => controller.abort()
  }, [mobile, location.pathname])
  return (
    <header className="app-header" data-compact={compact}>
      <div className="header-inner">
        {location.pathname !== '/' && <button className="back-button" type="button" aria-label="返回上一頁" onClick={back}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m14 5-7 7 7 7M7 12h14" /></svg>
        </button>}
        <NavLink to="/" className="brand" aria-label="TravelPilot｜旅程管家 首頁">
          <img src={branding.icon} alt="" width="44" height="44" />
          <span className="brand-text"><strong>TravelPilot</strong><span className="brand-subtitle">旅程管家</span></span>
        </NavLink>
        <div id="mobile-connection" />
        <PageNavigation />
      </div>
    </header>
  )
}
