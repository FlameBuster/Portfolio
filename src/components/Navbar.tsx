const links = ['Pipelines', 'Stack', 'About', 'Experience', 'Contact']

const Navbar = () => (
  <header className="sticky top-0 z-10 border-b border-white/8 bg-[#0d0816f2]">
    <div className="mx-auto flex min-h-[72px] max-w-[1240px] flex-wrap items-center justify-between gap-4 px-6 py-3">
      <a href="#top" className="flex items-center gap-2.5 font-mono text-[15px] text-ink no-underline">
        <span className="size-2.5 rounded-[3px] bg-lav shadow-[0_0_14px_#a363ff]" aria-hidden="true" />
        akul.rajeevan
      </a>
      <nav aria-label="Primary" className="site-links flex flex-wrap gap-x-3 gap-y-2 text-sm sm:gap-x-7 sm:text-[15px] font-medium">
        {links.map((l) => (
          <a key={l} href={`#${l.toLowerCase()}`} className="text-dim no-underline transition-colors hover:text-ink">
            {l}
          </a>
        ))}
      </nav>
      <div className="hidden items-center gap-2 rounded-full border border-white/15 px-3.5 py-1.5 font-mono text-[13px] text-dim lg:flex">
        <span className="live-dot size-2 rounded-full bg-mint" aria-hidden="true" />
        pipeline: healthy · 08:00 IST
      </div>
    </div>
  </header>
)

export default Navbar
