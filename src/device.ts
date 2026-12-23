import { useSyncExternalStore } from 'react'

const wide = matchMedia('(min-width: 1024px)')
const subscribe = (changed: () => void) => {
  wide.addEventListener('change', changed)
  return () => wide.removeEventListener('change', changed)
}

// WebGL scenes only run on wide screens: compiling their shaders can freeze a phone for seconds.
export const useWide = () => useSyncExternalStore(subscribe, () => wide.matches)

// Resolves once the page has settled, so 3D code doesn't compete with the text (Safari has no requestIdleCallback).
export const idle = () => new Promise<unknown>((go) => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300)))
