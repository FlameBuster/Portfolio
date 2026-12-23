const links = ['Pipelines', 'Stack', 'About', 'Experience', 'Contact']

const Navbar = ({ paused, toggle }: { paused: boolean; toggle: () => void }) => (
  <header className="sticky top-0 z-10 border-b border-white/8 bg-[#0d0816f2]">
    <div className="mx-auto flex min-h-[72px] max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <a href="#top" className="-my-2.5 flex items-center gap-2.5 py-2.5 font-mono text-[15px] text-ink no-underline">
        <span className="size-2.5 rounded-[3px] bg-lav shadow-[0_0_14px_#a363ff]" aria-hidden="true" />
        akul.rajeevan
      </a>
      <nav aria-label="Primary" className="site-links max-sm:order-1 max-sm:w-full flex flex-wrap gap-x-3 gap-y-6 text-sm max-[359px]:gap-x-2.5 max-[359px]:text-xs sm:gap-x-7 sm:text-[15px] font-medium">
        {links.map((l) => (
          <a key={l} href={`#${l.toLowerCase()}`} className="-my-3 py-3 text-dim no-underline transition-colors hover:text-ink">
            {l}
          </a>
        ))}
      </nav>
      <div className="flex items-center gap-2">
        <div className="hidden items-center rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[13px] text-dim lg:flex">
          runs hourly · 09:10 to 22:10 IST
        </div>
        <button type="button" onClick={toggle} aria-label={paused ? 'Play motion' : 'Pause motion'} title={paused ? 'Play motion' : 'Pause motion'} className="-my-2.5 grid size-11 cursor-pointer place-items-center rounded-full text-dim transition-colors hover:text-ink motion-reduce:hidden">
          <svg viewBox="0 0 12 12" className="size-3 fill-current" aria-hidden="true">
            <path d={paused ? 'M2 0l10 6-10 6z' : 'M1 0h3.5v12H1zM7.5 0H11v12H7.5z'} />
          </svg>
        </button>
      </div>
    </div>
  </header>
)

export default Navbar
