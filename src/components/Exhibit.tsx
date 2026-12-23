import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { idle, useWide } from '../device'
import type { ExhibitName } from '../exhibits'

// 3D object for a section. Loads just before it scrolls into view, holds still under reduced motion, and
// shows `fallback` until it is ready, or for good on small screens, with data saver on or when WebGL is unavailable. Children marked `data-pin` are
// attached to the exhibit's pins, in order.
const Exhibit = ({ name, className, children, fallback = null, row = false, step }: { name: ExhibitName; className: string; children?: ReactNode; fallback?: ReactNode; row?: boolean; step?: number }) => {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wide = useWide()
  const still = !!useReducedMotion()
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData

  useEffect(() => {
    const el = canvas.current
    if (!el) return
    let stop: (() => void) | undefined
    let gone = false
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        idle()
          .then(() => import('../exhibits'))
          .then(async ({ mountExhibit, loadReflections }) => {
            const reflections = await loadReflections()
            if (!gone) stop = mountExhibit(el, name, reflections, { still, row, labels: [...el.parentElement!.querySelectorAll<HTMLElement>('[data-pin]')] }, () => setState('ready'), () => setState('failed'))
          })
          .catch(() => setState('failed'))
      },
      { rootMargin: '500px' },
    )
    near.observe(el)
    return () => {
      gone = true
      near.disconnect()
      stop?.()
    }
  }, [name, still, row, wide])

  if (!wide || saveData || state === 'failed') return fallback
  return (
    <div className={`relative ${className}`}>
      {state === 'loading' && fallback && <div className="absolute inset-0 grid items-center">{fallback}</div>}
      <div className={`absolute inset-0 transition-opacity duration-700 ${state === 'ready' ? '' : 'invisible opacity-0'}`}>
        <canvas ref={canvas} data-step={step} aria-hidden="true" className={`exhibit absolute inset-0 size-full ${row ? '[--side:1%]' : ''}`} />
        {children}
      </div>
    </div>
  )
}

export default Exhibit
