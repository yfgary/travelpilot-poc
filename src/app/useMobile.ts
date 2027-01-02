import { useSyncExternalStore } from 'react'

const mobile = window.matchMedia('(max-width: 700px)')
function subscribe(notify: () => void) {
  mobile.addEventListener('change', notify)
  return () => mobile.removeEventListener('change', notify)
}
export function useMobile() {
  return useSyncExternalStore(subscribe, () => mobile.matches)
}
