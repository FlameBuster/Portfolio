import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { run } from '../content'
import { Reveal, Section } from './Section'

const HOLD = 4 // ticks to rest on the finished run before replaying
const money = (n: number) => n.toLocaleString('en-IN')

function status(pace: number) {
  if (pace < 90) return { text: 'under', tone: 'text-amber' }
  if (pace > 110) return { text: 'over', tone: 'text-rose' }
  return { text: 'on track', tone: 'text-mint' }
}

// Replays one pipeline run: each tick prints a log line, and the table fills as the matching step completes.
const System = ({ paused, toggle }: { paused: boolean; toggle: () => void }) => {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref)
  const reduced = useReducedMotion()
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (reduced || !inView || paused) return
    const timer = setInterval(() => setTick((t) => (t + 1) % (run.log.length + HOLD)), 1800) // slow enough to read each note
    return () => clearInterval(timer)
  }, [reduced, inView, paused])

  const line = reduced ? run.log.length - 1 : Math.min(tick, run.log.length - 1)
  const done = (step: string) => line >= run.log.findIndex((l) => l.step === step)
  const progress = Math.round(((line + 1) / run.log.length) * 100)

  const flat = (
          <div className="grid lg:grid-cols-2 world:grid-cols-1">
            {/* in the 3D world the monitor beside the panel prints this log */}
            <ol className="world:sr-only! scan relative m-0 list-none overflow-hidden border-line p-5 font-mono text-[12.5px] leading-[1.9] max-lg:border-b lg:border-r">
              {run.log.map((l, i) => (
                <li key={l.text} className={`flex gap-3 transition-opacity duration-200 ${i <= line ? '' : 'opacity-0'}`}>
                  <span className="shrink-0 text-faint">{l.at}</span>
                  <span className={`whitespace-pre-wrap ${{ info: 'text-dim', warn: 'text-amber', ok: 'text-mint' }[l.level]}`}>
                    {l.text}
                    <span className="sr-only">. {l.note}</span>
                    {i === line && !reduced && <span className="caret ml-1 inline-block h-3 w-1.5 bg-lav align-middle" aria-hidden="true" />}
                  </span>
                </li>
              ))}
            </ol>
            <div className="p-5">
              <div className="mb-3 flex items-center justify-between font-mono text-xs">
                <span className="text-lav">table: pacing_hourly</span>
                <span aria-hidden="true" className={done('load') ? 'text-mint' : 'text-faint'}>{done('load') ? '● committed' : '○ staging'}</span>
              </div>
              <div className="relative">
              {!done('extract') && <div aria-hidden="true" className="absolute inset-x-0 top-1/2 text-center font-mono text-[13px] text-dim">waiting for data…</div>}
              <table className="w-full border-collapse text-left font-mono text-[12.5px] tabular-nums">
                <thead className="text-faint">
                  <tr>
                    {['line_item', 'plan', 'spend', 'pace', 'status'].map((h) => (
                      <th key={h} scope="col" className={`border-b border-line pb-2 font-normal ${h === 'plan' ? 'max-sm:hidden' : ''}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {run.rows.map((r, i) => {
                    const pace = (r.spend / r.plan) * 100
                    const s = status(pace)
                    const cell = (shown: boolean) => `cell border-b border-white/6 py-2.5 ${shown ? 'cell-in' : ''}`
                    const wait = { transitionDelay: `${i * 90}ms` }
                    return (
                      <tr key={r.id}>
                        <td className={cell(done('extract'))} style={wait}>{r.id}</td>
                        <td className={`${cell(done('plan'))} max-sm:hidden`} style={wait}>₹{money(r.plan)}</td>
                        <td className={cell(done('extract'))} style={wait}>₹{money(r.spend)}</td>
                        <td className={cell(done('score'))} style={wait}>{pace.toFixed(1)}%</td>
                        <td className={`${cell(done('score'))} ${s.tone}`} style={wait}>{s.text}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              </div>
            </div>
          </div>
  )

  return (
    <Section id="system" path="/system" title="Inside one hourly run">
      <Reveal>
        <p className="mt-0 mb-5 max-w-[60ch] text-dim">Every hour, this job checks whether each ad is spending its budget at the right speed, and flags the ones that aren't.</p>
        <div ref={ref} data-step={line} className="overflow-clip rounded-[18px] border border-line bg-[#0e0916]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 font-mono text-xs text-faint">
            <span>pacing_run · replay with example data</span>
            {!reduced && (
              <button type="button" aria-label={paused ? 'play motion' : 'pause motion'} onClick={toggle} className="min-h-8 cursor-pointer rounded-full border border-white/20 px-3 text-ink transition-colors hover:border-lav">
                {paused ? 'play' : 'pause'}
              </button>
            )}
          </div>
          <div className="h-0.5 bg-lav transition-[width] duration-500" style={{ width: `${progress}%` }} aria-hidden="true" />
          {/* the log carries these notes for screen readers */}
          <p aria-hidden="true" className="m-0 min-h-24 border-b border-line px-5 py-3 text-[15px] leading-6 text-ink sm:min-h-0">{run.log[line].note}</p>
          {flat}
        </div>
      </Reveal>
    </Section>
  )
}

export default System
