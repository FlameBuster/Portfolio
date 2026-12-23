import { animate, useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { stats } from '../content'
import { Reveal } from './Section'

// Counts up, overshoots a touch and settles on the exact value (the "One Thousand" move).
function Counter({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true })
  const reduced = useReducedMotion()
  const [shown, setShown] = useState(reduced ? value : 0)

  useEffect(() => {
    if (!inView || reduced) return
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.2, 1.35, 0.4, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    })
    return () => controls.stop()
  }, [inView, reduced, value])

  return (
    <div ref={ref} className="carved font-mono text-[56px] leading-tight font-semibold tracking-[-0.03em] tabular-nums">
      <span aria-hidden="true">{reduced ? value : shown}</span>
      <span className="sr-only">{value}</span>
    </div>
  )
}

const Stats = () => (
  <div className="mb-3 grid gap-x-4 gap-y-6 md:grid-cols-3">
    {stats.map((s, i) => (
      <Reveal key={s.label} delay={0.1 + i * 0.06} className="slab rounded-2xl border border-lav/30 bg-gradient-to-b from-[#21153a] to-[#150e22] p-5">
        <Counter value={s.value} />
        <div className="text-sm text-dim">{s.label}</div>
      </Reveal>
    ))}
  </div>
)

export default Stats
