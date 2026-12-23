import { motion, useInView, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

const spring = { stiffness: 60, damping: 16 }

// Decorative isometric stage: x and y lie on the floor, z points up. It turns with the mouse.
export function Scene({ w, d, className = '', scale = '', children }: { w: number; d: number; className?: string; scale?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  const rotateX = useSpring(58, spring)
  const rotateZ = useSpring(-45, spring)

  useEffect(() => {
    if (reduced || !inView) return
    const turn = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      rotateX.set(58 - (e.clientY / innerHeight - 0.5) * 16)
      rotateZ.set(-45 + (e.clientX / innerWidth - 0.5) * 36)
    }
    window.addEventListener('pointermove', turn)
    return () => window.removeEventListener('pointermove', turn)
  }, [inView, reduced, rotateX, rotateZ])

  return (
    <div ref={ref} aria-hidden="true" className={`scene pointer-events-none items-end justify-center ${className} ${inView ? '' : 'paused'}`}>
      <div className={`solid ${scale}`}>
        <motion.div className="solid relative" style={{ width: w, height: d, rotateX, rotateZ }}>
          <div className="floor" />
          {children}
        </motion.div>
      </div>
    </div>
  )
}

// Only the three faces the camera can see: top, front and left.
export function Box({ w, d, h, tone, label }: { w: number; d: number; h: number; tone: string; label?: string }) {
  return (
    <div className={`box ${tone}`} style={{ width: w, height: d }}>
      <span className="top" style={{ transform: `translateZ(${h}px)` }} />
      <span className="front" style={{ height: h }}>
        {label}
      </span>
      <span className="left" style={{ width: h }} />
    </div>
  )
}

// Places children at a point on the stage; `float` makes them hover, offset by that many seconds.
export function At({ x = 0, y = 0, z = 0, float, children }: { x?: number; y?: number; z?: number; float?: number; children: ReactNode }) {
  return (
    <div className="solid absolute" style={{ left: x, top: y, transform: `translateZ(${z}px)` }}>
      {float === undefined ? (
        children
      ) : (
        <div className="float solid" style={{ animationDelay: `${-float}s` }}>
          {children}
        </div>
      )}
    </div>
  )
}
