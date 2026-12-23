import { motion } from 'motion/react'
import { toolStages } from '../content'
import { Section } from './Section'
import { ease } from '../ease'
import Exhibit from './Exhibit'
import Tilt from './Tilt'

// Tiles flip up in a wave, in pipeline order (the "Motion Suite" move).
const Tiles = () => (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4 [perspective:900px]">
      {toolStages.map((s, i) => (
        <motion.div
          key={s.step}
          className="flex"
          initial={{ opacity: 0, rotateX: -70 }}
          whileInView={{ opacity: 1, rotateX: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease, delay: i * 0.08 }}
          style={{ transformOrigin: 'top' }}
        >
          <Tilt className="flex w-full flex-col gap-3 rounded-2xl border border-line bg-[#100b18] p-5">
            <div className="font-mono text-xs text-lav">{s.step}</div>
            <div className="lift text-lg font-semibold">{s.name}</div>
            <ul className="lift m-0 [--z:16px] flex list-none flex-wrap gap-2 p-0">
              {s.tools.map((t) => (
                <li key={t} className="rounded-md border border-white/10 px-2 py-1 text-[13px] text-dim">
                  {t}
                </li>
              ))}
            </ul>
          </Tilt>
        </motion.div>
      ))}
    </div>
)

const Stack = () => (
  <Section id="stack" path="/stack" title="Tools, in pipeline order">
    <Exhibit name="stack" row className="aspect-[21/10]" fallback={<Tiles />}>
      <ol className="sr-only">
        {toolStages.map((s) => (
          <li key={s.step}>
            {s.name}: {s.tools.join(', ')}
          </li>
        ))}
      </ol>
    </Exhibit>
  </Section>
)

export default Stack
