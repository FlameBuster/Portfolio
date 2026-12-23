import { useInView, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { idle, useWide } from '../device'
import Warehouse from './Warehouse'

const links = [
  ['#pipelines', 'Pipelines'],
  ['#system', 'Live run'],
  ['#next', 'Building next'],
  ['#stack', 'Stack'],
  ['#about', 'About'],
  ['#experience', 'Experience'],
  ['#contact', 'Contact'],
]

// The 3D world behind the page, whose objects link to the sections. Falls back to the CSS stack on small screens, when motion is
// reduced, data saver is on, or WebGL is missing, fails or crashes.
const HeroScene = () => {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  const hero = useRef<HTMLDivElement>(null)
  const inView = useInView(hero, { amount: 0.7, initial: true })
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
  const wide = useWide()
  const plain = !wide || reduced || saveData || state === 'failed'

  useEffect(() => {
    if (plain) return
    let stop: (() => void) | undefined
    let gone = false
    // The simple page is shorter, so keep the section being read in place when switching to it.
    const fail = () => {
      if (gone) return
      const reading = [...document.querySelectorAll('main > section[id]')].reverse().find((s) => s.getBoundingClientRect().top < innerHeight / 2)
      flushSync(() => setState('failed'))
      reading?.scrollIntoView({ behavior: 'instant' })
    }
    idle()
      .then(() => (gone ? undefined : import('../dataCenter')))
      .then(async (scene) => {
        const reflections = await scene?.loadReflections()
        if (!scene || !reflections || gone || !canvas.current || !box.current) return
        const labels = new Map([...box.current.querySelectorAll('a')].map((a) => [a.hash, a]))
        stop = scene.mountDataCenter(canvas.current, reflections, labels, () => setState('ready'), fail)
      })
      .catch(fail)
    return () => {
      gone = true
      stop?.()
    }
  }, [plain])

  if (plain) {
    return (
      <div className="flex items-center lg:absolute lg:inset-y-0 lg:right-0 lg:w-[42%]">
        <Warehouse />
      </div>
    )
  }

  return (
    <>
    <div ref={hero} data-still className="pointer-events-none absolute inset-0" />
    <div
      ref={box}
      data-still
      data-world
      data-menu={(state === 'ready' && inView) || undefined}
      className={`fixed inset-0 transition-opacity duration-1000 ${state === 'ready' ? '' : 'opacity-0'}`}
    >
      <canvas ref={canvas} className="absolute inset-0 size-full" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent_34%,#0c0813_50%)] opacity-0 will-change-[opacity]" />
      <nav aria-label="Data centre map">
        {links.map(([href, text]) => (
          <a
            key={href}
            href={href}
            className="absolute top-0 left-0 rounded-full will-change-transform border border-white/20 bg-[#0e0916cc] px-3 py-1.5 font-mono text-[11px] whitespace-nowrap text-ink no-underline transition-colors hover:border-mint data-hot:border-mint data-hot:text-mint sm:text-xs"
          >
            {text}
          </a>
        ))}
      </nav>
    </div>
    </>
  )
}

export default HeroScene
