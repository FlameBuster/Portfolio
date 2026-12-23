import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { ease } from '../ease'

// Fades and lifts its children once, the first time they scroll into view.
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </motion.div>
  )
}

export function Section({ id, path, title, children, label }: { id?: string; path: string; title: string; children: ReactNode; label?: string }) {
  return (
    <section id={id} aria-label={label} className="pt-20">
      <Reveal className="mb-6">
        <div className="font-mono text-[13px] tracking-[0.08em] text-lav">{path}</div>
        <h2 className="mt-2.5 mb-0 text-4xl leading-[1.1] font-bold tracking-[-0.04em] md:text-5xl">{title}</h2>
      </Reveal>
      {children}
    </section>
  )
}
