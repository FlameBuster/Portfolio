import { useState } from 'react'
import { profile } from '../content'
import { Reveal } from './Section'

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
      <Reveal className="flex flex-col gap-5 rounded-[22px] border border-lav/25 bg-gradient-to-b from-[#1a1029] to-[#0e0916] p-[clamp(24px,5vw,56px)]">
        <div className="font-mono text-sm text-faint">$ akul --contact</div>
        <h2 className="m-0 text-[clamp(36px,5vw,56px)] leading-[1.05] font-bold tracking-[-0.04em]">Have data that needs a pipeline?</h2>
        <div className="flex flex-col gap-2.5 font-mono text-[15px]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="inline-block w-[11ch] text-faint">email</span>
            <a href={`mailto:${profile.email}`} className="text-lav-soft hover:text-ink">
              {profile.email}
            </a>
            <button
              type="button"
              onClick={copy}
              className="min-h-11 cursor-pointer rounded-full border border-white/20 px-4 text-[13px] text-ink transition-colors hover:border-lav active:scale-95"
            >
              <span aria-live="polite">{copied ? '✓ copied' : 'copy'}</span>
            </button>
          </div>
          {profile.links.map((l) => (
            <div key={l.label} className="flex flex-wrap gap-x-3">
              <span className="inline-block w-[11ch] text-faint">{l.label}</span>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-lav-soft hover:text-ink">
                {l.text}
              </a>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}

export default Contact
