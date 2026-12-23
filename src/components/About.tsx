import { about, profile } from '../content'
import { Reveal } from './Section'
import Exhibit from './Exhibit'
import Tilt from './Tilt'

const record: [string, string | string[]][] = [
  ['name', profile.name],
  ['role', profile.role],
  ['based_in', profile.basedIn],
  ['focus', ['ETL', 'ad-tech APIs', 'automation', 'AI']],
]

const str = (s: string) => <span className="text-mint">"{s}"</span>

const About = () => (
  <section id="about" className="grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-start gap-10 pt-24 md:pt-32">
    <Reveal className="flex flex-col gap-4">
      <div className="font-mono text-[13px] tracking-[0.08em] text-lav">/about</div>
      <h2 className="m-0 text-4xl leading-[1.1] font-bold tracking-[-0.04em] md:text-5xl">About me</h2>
      {about.map((p) => (
        <p key={p} className="m-0 text-[17px] text-pretty text-dim">
          {p}
        </p>
      ))}
    </Reveal>
    <Reveal delay={0.1}>
      <Exhibit name="about" className="mb-4 h-[280px] sm:h-[380px]">
        {['basketball', 'badminton', 'gym'].map((hobby) => (
          <div key={hobby} data-pin className="pin px-2.5 py-1 font-mono text-xs">
            {hobby}
          </div>
        ))}
      </Exhibit>
      <Tilt className="rounded-[18px]">
      <pre className="m-0 rounded-[18px] border border-line bg-panel p-6 font-mono text-sm leading-[1.8] whitespace-pre-wrap text-dim">
        {'{\n'}
        {record.map(([k, v], i) => (
          <span key={k}>
            {'  '}
            <span className="text-lav-soft">"{k}"</span>:{' '}
            {Array.isArray(v) ? (
              <>
                [{v.map((x, j) => (
                  <span key={x}>
                    {str(x)}
                    {j < v.length - 1 && ', '}
                  </span>
                ))}]
              </>
            ) : (
              str(v)
            )}
            {i < record.length - 1 && ','}
            {'\n'}
          </span>
        ))}
        {'}'}
      </pre>
      </Tilt>
    </Reveal>
  </section>
)

export default About
