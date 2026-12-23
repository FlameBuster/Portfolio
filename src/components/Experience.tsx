import { motion } from 'motion/react'
import { experience } from '../content'
import { Section } from './Section'
import { ease } from '../ease'

// The rail draws down, then each run lands on it (the "Shoot Schedule" move).
const Timeline = () => (
      <div className="relative ml-1.5 flex flex-col gap-7 pl-7 world:gap-12">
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
            data-part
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
    <Timeline />
  </Section>
)

export default Experience
