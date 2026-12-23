import { MotionConfig } from 'motion/react'
import { useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import Home from './components/Home'
import Projects from './components/Projects'
import System from './components/System'
import Circuit from './components/Circuit'
import Stack from './components/Stack'
import About from './components/About'
import Experience from './components/Experience'
import Contact from './components/Contact'

function App() {
  const [paused, setPaused] = useState(false)
  const toggle = () => setPaused(!paused)
  // The 3D world and the CSS loops both watch this attribute.
  useEffect(() => void document.body.toggleAttribute('data-frozen', paused), [paused])

  // The browser looks for the section named in the address before React has made it, so jump there once it exists.
  // Reloading keeps the reader's place instead.
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    if (visit?.type === 'navigate') document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    // reducedMotion="user": with the OS setting on, motion skips movement and only fades.
    <MotionConfig reducedMotion="user">
      <Circuit />
      <Navbar paused={paused} toggle={toggle} />
      <main id="top" className="mx-auto max-w-[1240px] px-6">
        <Home />
        <Projects />
        <System paused={paused} toggle={toggle} />
        <Projects planned />
        <Stack />
        <About />
        <Experience />
        <Contact />
      </main>
      <footer className="border-t border-white/8 p-6 text-center font-mono text-xs text-faint">
        last deployed on Vercel · {__BUILD_DATE__}
      </footer>
    </MotionConfig>
  )
}

export default App
