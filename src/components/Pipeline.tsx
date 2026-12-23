import { motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { sources, stages } from '../content'
import { ease } from '../ease'
import Exhibit from './Exhibit'

const bars = [40, 55, 48, 70, 66, 84, 100]

function Connector({ delay, mint = false }: { delay: number; mint?: boolean }) {
  return (
    <div className="relative mx-auto h-8 w-0.5 bg-line lg:mx-2 lg:h-0.5 lg:w-auto" aria-hidden="true">
      <span
        className={`packet absolute size-2 rounded-full ${mint ? 'bg-mint shadow-[0_0_12px_#7ee0b3]' : 'bg-lav shadow-[0_0_12px_#a363ff]'}`}
        style={{ animationDelay: `${delay}s` }}
      />
    </div>
  )
}

function Stage({ tag, name, note }: { tag: string; name: string; note: string }) {
  return (
    <div className="lift rounded-2xl border border-white/12 bg-panel p-4 [--z:36px]">
      <div className="font-mono text-xs text-lav">{tag}</div>
      <div className="mt-1.5 font-semibold">{name}</div>
      <div className="text-[13px] text-dim">{note}</div>
    </div>
  )
}

// Flat version for narrow screens, where the 3D labels would not fit, and for browsers without WebGL.
const FlatPipeline = () => {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)

  return (
    <div
      ref={ref}
      role="group"
      aria-label="How this pipeline runs"
      className={`py-3 ${inView ? '' : 'paused'}`}
    >
      <div className="grid grid-cols-1 items-center lg:grid-cols-[1.1fr_.5fr_1fr_.5fr_1fr_.5fr_1fr_.5fr_1.3fr]">
        <div className="flex flex-col gap-2.5 font-mono text-[13px]">
          <div className="text-xs tracking-[0.08em] text-faint">SOURCES</div>
          {sources.map((s) => (
            <div key={s} className="rounded-[10px] border border-white/12 px-3 py-2">
              {s}
            </div>
          ))}
        </div>
        {stages.map((s, i) => (
          <div key={s.tag} className="contents">
            <Connector delay={i * 0.6} />
            <Stage {...s} />
          </div>
        ))}
        <Connector delay={1.8} mint />
        <div className="lift [--z:60px] rounded-2xl border border-lav/35 bg-gradient-to-b from-[#1d1230] to-panel p-4">
          <div className="font-mono text-xs text-mint">DASHBOARD</div>
          <div className="mt-1.5 mb-3 font-semibold">Planned vs achieved</div>
          <div className="flex h-16 items-end gap-1.5" aria-hidden="true">
            {bars.map((h, i) => (
              <motion.span
                key={i}
                className="flex-1 origin-bottom rounded-[3px]"
                style={{ height: `${h}%`, background: i === bars.length - 1 ? '#7ee0b3' : `rgb(197 155 255 / ${0.33 + i * 0.07})` }}
                initial={{ scaleY: 0.08 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease, delay: 0.2 + i * 0.06 }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const pin = 'pin whitespace-nowrap'

// Sources → Extract → Transform → Load → Dashboard, as a 3D machine with packets running through it.
const Pipeline = () => (
      <Exhibit name="pipelines" className="h-[470px]" fallback={<FlatPipeline />}>
        <div role="group" aria-label="How this pipeline runs">
          {sources.map((s) => (
            <div key={s} data-pin className={`${pin} px-2.5 py-1 font-mono text-xs`}>
              {s}
            </div>
          ))}
          {[...stages, { tag: 'DASHBOARD', name: 'Planned vs achieved', note: '' }].map((s) => (
            <div key={s.tag} data-pin className={`${pin} px-2.5 py-2 xl:px-3.5`}>
              <div className={`font-mono text-xs ${s.note ? 'text-lav' : 'text-mint'}`}>{s.tag}</div>
              <div className="mt-0.5 font-semibold">{s.name}</div>
              {s.note && <div className="text-[13px] text-dim max-xl:hidden">{s.note}</div>}
            </div>
          ))}
        </div>
      </Exhibit>
)

export default Pipeline
