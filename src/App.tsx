import { MotionConfig } from 'motion/react'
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
  return (
    // reducedMotion="user": with the OS setting on, motion skips movement and only fades.
    <MotionConfig reducedMotion="user">
      <Circuit />
      <Navbar />
      <main id="top" className="mx-auto max-w-[1240px] px-6">
        <Home />
        <Projects />
        <System />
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
