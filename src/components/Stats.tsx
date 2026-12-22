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
    <div ref={ref} className="font-mono text-[44px] tracking-[-0.03em] tabular-nums">
      {reduced ? value : shown}
    </div>
  )
}

const Stats = () => (
  <div className="grid md:grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
    {stats.map((s, i) => (
      <Reveal key={s.label} delay={0.1 + i * 0.06} className="bg-[#0e0916] p-5">
        <Counter value={s.value} />
        <div className="text-sm text-dim">{s.label}</div>
      </Reveal>
    ))}
  </div>
)

export default Stats
