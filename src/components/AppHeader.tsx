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
    let last = 0
    function update() {
      const y = main!.scrollTop
      if (y < 80 || y < last - 12) setCompact(false)
      else if (y > last + 12 && y > 150) setCompact(true)
      if (Math.abs(y - last) > 12) last = y
    }
    main.addEventListener('scroll', update, { passive: true })
    return () => main.removeEventListener('scroll', update)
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
