import { useState } from 'react'
import { profile } from '../content'
import { Reveal } from './Section'
import Exhibit from './Exhibit'

const Contact = () => {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.location.href = `mailto:${profile.email}` // clipboard blocked: fall back to the mail app
    }
  }

  return (
    <section id="contact" className="pt-24 pb-24 md:pt-32">
      <Reveal className="grid slab items-center gap-8 lg:grid-cols-[minmax(0,1fr)_440px] rounded-[22px] border border-lav/25 bg-gradient-to-b from-[#1a1029] to-[#0e0916] p-[clamp(24px,5vw,56px)]">
        <div className="flex flex-col gap-5">
          <div className="font-mono text-sm text-faint">$ akul --contact</div>
          <h2 className="m-0 text-[clamp(36px,5vw,56px)] leading-[1.05] font-bold tracking-[-0.04em]">Have data that needs a pipeline?</h2>
          <div className="flex flex-col gap-4 font-mono text-[15px]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="inline-block w-[11ch] text-faint">email</span>
              <a href={`mailto:${profile.email}`} className="key">
                {profile.email}
              </a>
              <button
                type="button"
                onClick={copy}
                className="key cursor-pointer"
              >
                <span aria-live="polite">{copied ? '✓ copied' : 'copy'}</span>
              </button>
            </div>
            {profile.links.map((l) => (
              <div key={l.label} className="flex flex-wrap items-center gap-x-3">
                <span className="inline-block w-[11ch] text-faint">{l.label}</span>
                <a href={l.href} target="_blank" rel="noopener noreferrer" className="key">
                  {l.text}
                </a>
              </div>
            ))}
          </div>
        </div>
        <Exhibit name="contact" className="h-[280px] lg:h-[420px]" />
      </Reveal>
    </section>
  )
}

export default Contact
