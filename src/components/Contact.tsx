import { useEffect, useRef, useState } from 'react'
import { site, contact as links } from '../data/site'
import { Icon } from './Icon'

export function Contact({
  enhanced = true,
  children,
}: {
  enhanced?: boolean
  children?: React.ReactNode
}) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timeout = useRef<number | undefined>(undefined)
  const emailRef = useRef<HTMLAnchorElement>(null)
  useEffect(() => () => window.clearTimeout(timeout.current), [])
  async function copyEmail() {
    window.clearTimeout(timeout.current)
    try {
      await navigator.clipboard.writeText(site.contact.email)
      setStatus('copied')
    } catch {
      // Select the visible address so a manual copy remains available.
      if (emailRef.current) {
        const range = document.createRange()
        range.selectNodeContents(emailRef.current)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
      }
      setStatus('failed')
    }
    timeout.current = window.setTimeout(() => setStatus('idle'), 5000)
  }
  return (
    <section
      id="contact"
      className="contact-section arrival"
      aria-labelledby="contact-title"
    >
      <div className="container contact-inner reveal">
        <h2 id="contact-title">
          Get in <span>touch</span>
        </h2>
        <p className="contact-description">
          {site.profile.opportunity}
          <br />
          Get in touch to discuss a role or a project.
        </p>
        <div className="email-row">
          <a ref={emailRef} className="contact-email" href={links.email}>
            {site.contact.email}
            <Icon name="external" size={22} />
          </a>
          {enhanced && (
            <button
              className="copy-button"
              onClick={copyEmail}
              aria-label={
                status === 'copied' ? 'Email copied' : 'Copy email address'
              }
            >
              <Icon name={status === 'copied' ? 'check' : 'copy'} size={19} />
            </button>
          )}
        </div>
        <p className="copy-status" role="status" aria-live="polite">
          {status === 'copied'
            ? 'Email address copied to clipboard.'
            : status === 'failed'
              ? 'Address selected. Press Ctrl+C or long-press to copy.'
              : '\u00a0'}
        </p>
        <div className="contact-socials">
          <a
            className="text-link"
            href={links.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="github" />
            GitHub <Icon name="external" size={13} />
          </a>
          <a
            className="text-link"
            href={links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="linkedin" />
            LinkedIn <Icon name="external" size={13} />
          </a>
        </div>
      </div>
      {children}
    </section>
  )
}
