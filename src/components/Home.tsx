import { profile } from '../content'
import HeroScene from './HeroScene'

const query = 'SELECT role FROM akul;'

const Home = () => (
  <section className="relative flex flex-col justify-center gap-4 pt-16 lg:min-h-[min(860px,calc(100svh-72px))] lg:pt-0">
    <div className="pointer-events-none relative z-1 flex flex-col gap-5 lg:max-w-[52%] [&_a]:pointer-events-auto">
      <div className="flex items-center gap-1 font-mono text-base text-lav">
        <span className="text-faint">&gt;</span>
        {/* typed out by a CSS steps() width animation; ch width matches the mono glyphs */}
        <span className="typed inline-block overflow-hidden whitespace-nowrap" style={{ width: `${query.length}ch` }}>
          {query}
        </span>
        <span className="caret h-[18px] w-[9px] bg-lav" aria-hidden="true" />
      </div>
      <h1 className="m-0 text-[clamp(48px,8vw,104px)] leading-none font-bold tracking-[-0.045em]">{profile.role}</h1>
      <p className="m-0 max-w-[640px] lg:max-w-[420px] xl:max-w-[500px] text-lg text-pretty text-dim md:text-xl">
        I'm {profile.name}. {profile.pitch}
      </p>
      <div className="mt-2 flex flex-wrap gap-3.5">
        <a href="#pipelines" className="inline-flex min-h-12 items-center rounded-full bg-lav px-6 font-semibold text-[#160b26] no-underline transition-colors hover:bg-lav-soft">
          View pipelines
        </a>
        {profile.resumeUrl && (
          <a href={profile.resumeUrl} download className="inline-flex min-h-12 items-center rounded-full border border-white/20 px-6 text-ink no-underline transition-colors hover:border-lav">
            Résumé ↓
          </a>
        )}
      </div>
    </div>
    <HeroScene />
  </section>
)

export default Home
