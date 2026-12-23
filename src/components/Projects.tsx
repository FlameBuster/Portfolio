import { motion } from 'motion/react'
import { projects, roadmap } from '../content'
import { Section } from './Section'
import { ease } from '../ease'
import Exhibit from './Exhibit'
import Pipeline from './Pipeline'
import Stats from './Stats'
import Tilt from './Tilt'

const Flow = ({ text }: { text: string }) => <div className="lift rounded-[10px] border border-dashed border-lav/30 px-3 py-2.5 font-mono text-[12.5px] text-lav-soft">{text}</div>

const Projects = ({ planned = false }: { planned?: boolean }) => (
  <Section {...(planned ? { id: 'next', path: '/next', title: 'Building next, one a week' } : { id: 'pipelines', path: '/pipelines', title: "What I've built" })}>
    <div>
    {planned && <Exhibit name="next" row className="-mb-14 h-[340px]" />}
    <div className={planned ? 'relative grid gap-5 md:grid-cols-2 lg:grid-cols-4' : 'flex flex-wrap gap-5'}>
      {(planned ? roadmap : projects).map((p, i) => (
        <motion.article
          key={p.id}
          className={`flex ${p.featured ? 'basis-full' : 'basis-[min(360px,100%)]'} grow`}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6, ease, delay: (i % 3) * 0.06 }}
        >
          <Tilt max={planned ? 7 : 3} className="flex w-full flex-col gap-3.5 rounded-[18px] border border-line bg-[#120d1b] p-6 transition-[border-color] duration-300 hover:border-lav/40">
            <div className="flex justify-between gap-3 font-mono text-xs text-faint">
              <span>{p.id}</span>
              <span className={planned ? 'text-lav-soft' : 'text-mint'}>{planned ? '○' : '●'} {p.cadence}</span>
            </div>
            <h3 className="lift m-0 text-[22px] leading-tight font-semibold tracking-[-0.02em]">{p.name}</h3>
            <p className="m-0 text-[15px] text-pretty text-dim">{p.desc}</p>
            {p.featured ? (
              <>
                <Pipeline />
                <Stats />
              </>
            ) : p.exhibit ? (
              <Exhibit name={p.exhibit} className="h-[340px]" fallback={<Flow text={p.flow!} />}>
                {p.flow!.split(' → ').map((part) => (
                  <div key={part} data-pin className="pin px-3.5 py-2 font-semibold whitespace-nowrap">
                    {part}
                  </div>
                ))}
              </Exhibit>
            ) : (
              <Flow text={p.flow!} />
            )}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 text-[13px] text-faint">
              <span>{p.stack}</span>
              {p.links && (
                <span className="flex gap-4">
                  {p.links.map((l) => (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="text-lav-soft hover:text-ink">
                      {l.text} ↗
                    </a>
                  ))}
                </span>
              )}
            </div>
          </Tilt>
        </motion.article>
      ))}
    </div>
    </div>
  </Section>
)

export default Projects
