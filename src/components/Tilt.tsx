import { motion, useReducedMotion, useSpring } from 'motion/react'
import type { PointerEvent, ReactNode } from 'react'

const spring = { stiffness: 180, damping: 18 }

// Leans towards the mouse; children with the `lift` class look raised on hover.
// Use a small `max` on wide cards, which exaggerate the perspective.
const Tilt = ({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) => {
  const reduced = useReducedMotion()
  const rotateX = useSpring(0, spring)
  const rotateY = useSpring(0, spring)

  const lean = (e: PointerEvent<HTMLDivElement>) => {
    if (reduced || e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - box.left) / box.width
    const py = (e.clientY - box.top) / box.height
    rotateX.set((0.5 - py) * 2 * max)
    rotateY.set((px - 0.5) * 2 * max)
    e.currentTarget.style.setProperty('--px', String(px - 0.5))
    e.currentTarget.style.setProperty('--py', String(py - 0.5))
    e.currentTarget.style.setProperty('--mx', `${px * 100}%`)
    e.currentTarget.style.setProperty('--my', `${py * 100}%`)
  }
  const settle = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <motion.div className={`card ${className}`} style={{ rotateX, rotateY, transformPerspective: 7000 / max }} onPointerMove={lean} onPointerLeave={settle}>
      {children}
    </motion.div>
  )
}

export default Tilt
