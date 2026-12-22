import { motion } from 'motion/react'
import { toolStages } from '../content'
import { Section } from './Section'
import { ease } from '../ease'

// Tiles flip up in a wave, in pipeline order (the "Motion Suite" move).
const Stack = () => (
  <Section id="stack" path="/stack" title="Tools, in pipeline order">
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4 [perspective:900px]">
      {toolStages.map((s, i) => (
        <motion.div
          key={s.step}
          className="flex flex-col gap-3 rounded-2xl border border-line bg-white/[0.016] p-5"
          initial={{ opacity: 0, rotateX: -70 }}
          whileInView={{ opacity: 1, rotateX: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease, delay: i * 0.08 }}
          style={{ transformOrigin: 'top' }}
        >
          <div className="font-mono text-xs text-lav">{s.step}</div>
          <div className="text-lg font-semibold">{s.name}</div>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {s.tools.map((t) => (
              <li key={t} className="rounded-md border border-white/10 px-2 py-1 text-[13px] text-dim">
                {t}
              </li>
            ))}
          </ul>
        </motion.div>
      ))}
    </div>
  </Section>
)

export default Stack
