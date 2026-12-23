import { motion } from 'motion/react'
import { experience } from '../content'
import { Section } from './Section'
import { ease } from '../ease'
import Exhibit from './Exhibit'

// The rail draws down, then each run lands on it (the "Shoot Schedule" move).
const Timeline = () => (
      <div className="relative ml-1.5 flex flex-col gap-7 pl-7">
        <motion.span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-px origin-top bg-white/20"
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease }}
        />
        {experience.map((e, i) => (
          <motion.div
            key={e.title}
            initial={{ opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease, delay: 0.3 + i * 0.15 }}
          >
            <div className={`font-mono text-[13px] ${e.current ? 'text-mint' : 'text-faint'}`}>✓ {e.when}</div>
            <div className="mt-1 text-xl font-semibold">{e.title}</div>
            <div className="text-sm text-dim">{e.note}</div>
          </motion.div>
        ))}
      </div>
)

const Experience = () => (
  <Section id="experience" path="/run-history" title="Experience" label="Experience">
    <Exhibit name="experience" className="h-[600px]" fallback={<Timeline />}>
      {experience.map((e) => (
        <div key={e.title} data-pin className="pin w-[20%] p-2.5 xl:p-3.5">
          <div className={`font-mono text-xs ${e.current ? 'text-mint' : 'text-faint'}`}>{e.when}</div>
          <div className="mt-1 text-[15px] leading-snug font-semibold text-balance xl:text-base">{e.title}</div>
          <div className="mt-1 text-[13px] leading-snug text-pretty text-dim">{e.note}</div>
        </div>
      ))}
    </Exhibit>
  </Section>
)

export default Experience
