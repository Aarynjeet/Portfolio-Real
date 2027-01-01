import { Storm } from './components/Storm'
import type { Look } from './look'
import { Space } from './components/Space'
import { Starfield } from './components/Starfield'
import { Launch, Chart } from './components/Launch'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './components/Icon'
import { Contact } from './components/Contact'
import { site, roles, contact as links } from './data/site'
import { work, type Work } from './data/work'
const { profile } = site
import type { ComponentType } from 'react'
import { BackgroundInfo } from './components/BackgroundInfo'

const sections = ['Home', 'Projects', 'Experience', 'About']
const hash = (label: string) =>
  label === 'Home' ? '#top' : '#' + label.toLowerCase()
const categories = ['All', ...new Set(work.flatMap((p) => p.filters))]
const projectHash = (p: Work) => '#project-' + p.id
function ImagePreview({ item }: { item: Work }) {
  const [failed, setFailed] = useState(false)
  if (!item.media || failed) return null
  return (
    <img
      src={'/projects/' + item.media + '.jpg'}
      width="1280"
      height={item.media === 'flow' ? 616 : 845}
      loading="lazy"
      alt={item.alt}
      onError={() => setFailed(true)}
    />
  )
}
function Details({ item }: { item: Work }) {
  return (
    <>
      <p>
        {item.summary} {item.contribution}
      </p>
      <div className="actions">
        {item.repo && (
          <a href={item.repo}>
            Repository <Icon name="github" />
          </a>
        )}
        {item.live && (
          <a href={item.live}>
            {item.id === 'agriculture' ? 'Team report' : 'Live site'}{' '}
            <Icon name="external" />
          </a>
        )}
      </div>
      <ImagePreview item={item} />
      {!item.media && item.steps && (
        <ol className="process" aria-label="How the project works">
          {item.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {item.details.map(([title, body]) => (
        <div key={title}>
          <h4>{title}</h4>
          <p>{body}</p>
        </div>
      ))}
      <h4>Technologies</h4>
      <p>{item.tools.join(' · ')}</p>
    </>
  )
}
function Showcase({ enhanced, skill }: { skill: string; enhanced: boolean }) {
  const [filter, setFilter] = useState('All')
  const [list, setList] = useState(false)
  const [selected, select] = useState<Work>()
  const dialog = useRef<HTMLDialogElement>(null)

  const opener = useRef<HTMLElement | null>(null)
  const items = work.filter(
    (p) => filter === 'All' || p.filters.includes(filter),
  )
  useEffect(() => {
    function sync() {
      const item = work.find((p) => projectHash(p) === location.hash)
      if (item && history.state?.fromSkill)
        opener.current = document.activeElement as HTMLElement
      select(item)
      if (item && !history.state?.briefing && !history.state?.fromSkill)
        document.getElementById('projects')?.scrollIntoView?.()
    }
    sync()
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    const modal = dialog.current!
    if (selected) {
      modal.showModal()
      modal.scrollTop = 0
      modal.querySelector('h3')?.focus({ preventScroll: true })
    } else if (modal.open) {
      modal.close()
      if (opener.current?.isConnected)
        opener.current.focus({ preventScroll: true })
      opener.current = null
    }
  }, [selected])
  function close() {
    if (history.state?.briefing || history.state?.fromSkill) history.back()
    else {
      history.replaceState(null, '', '#projects')
      select(undefined)
      document.getElementById('projects')?.focus()
      document.getElementById('projects')?.scrollIntoView?.()
    }
  }
  return (
    <section id="projects" tabIndex={-1}>
      <h2>Projects</h2>
      {enhanced && (
        <div className="filters" role="group" aria-label="Project filters">
          {categories.map((c) => (
            <button
              key={c}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {c}
            </button>
          ))}
          <div>
            <span role="status">
              {items.length} {items.length === 1 ? 'project' : 'projects'}
            </span>
            <button aria-pressed={list} onClick={() => setList(!list)}>
              {list ? 'Show previews' : 'List view'}
            </button>
          </div>
        </div>
      )}
      <div className={list ? 'list' : 'features'}>
        {items.map((p) => (
          <article
            key={p.id}
            data-project={p.id}
            data-match={p.tools.includes(skill) || undefined}
          >
            {!list && (
              <div className="launch">
                <Space object={p.id} />
              </div>
            )}
            {enhanced && !list && p.media && (
              <a
                className="preview"
                href={projectHash(p)}
                tabIndex={-1}
                aria-label={'Preview ' + p.title}
                onClick={(e) => {
                  e.preventDefault()
                  ;(
                    e.currentTarget.nextElementSibling?.querySelector(
                      '.brief',
                    ) as HTMLElement
                  )?.click()
                }}
              >
                <ImagePreview item={p} />
              </a>
            )}
            <div>
              <p className="status">
                {p.status}
                {p.status !== p.filters.at(-1) && ' · ' + p.filters.at(-1)}
              </p>
              <h3>{p.title}</h3>
              {enhanced && (
                <>
                  <p>{p.summary}</p>
                  <p>{p.contribution}</p>
                </>
              )}
              {enhanced ? (
                <a
                  className="brief"
                  href={projectHash(p)}
                  aria-label={'Open ' + p.title + ' briefing'}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return
                    e.preventDefault()
                    opener.current = e.currentTarget
                    history.pushState({ briefing: true }, '', projectHash(p))
                    select(p)
                  }}
                >
                  View briefing <Icon name="arrow" />
                </a>
              ) : (
                <div id={'project-' + p.id}>
                  <Details item={p} />
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-labelledby="brief-title"
        onCancel={(e) => {
          e.preventDefault()
          close()
        }}
        onClick={(e) => {
          if (e.target === dialog.current) close()
        }}
      >
        {selected && (
          <div className="inside">
            <button
              className="round close"
              aria-label="Close briefing"
              onClick={close}
            >
              <Icon name="close" size={24} />
            </button>
            <p className="status">
              {selected.status}
              {selected.status !== selected.filters.at(-1) &&
                ' · ' + selected.filters.at(-1)}
            </p>
            <h3 id="brief-title" tabIndex={-1}>
              {selected.title}
            </h3>
            <Details item={selected} />
          </div>
        )}
      </dialog>
    </section>
  )
}
function ResumeLinks() {
  return (
    <>
      <a
        className="brief"
        href="/resume.pdf"
        target="_blank"
        rel="noopener noreferrer"
      >
        View Resume <Icon name="external" />
      </a>
      <a className="brief" href="/resume.pdf" download="resume.pdf">
        Download Resume <Icon name="download" />
      </a>
    </>
  )
}

function ResumeButton() {
  return (
    <a
      className="primary"
      href="/resume.pdf"
      target="_blank"
      rel="noopener noreferrer"
    >
      Resume <Icon name="external" size={16} />
    </a>
  )
}
export default function App({
  Scene,
}: {
  Scene?: ComponentType<{ active: boolean; returning?: boolean; look?: Look }>
} = {}) {
  const [skill, setSkill] = useState('')
  const [enhanced, setEnhanced] = useState(false)
  const [look, setLook] = useState<Look>('pegasus')
  const choose = (dragon: boolean) => {
    setLook(
      dragon
        ? new URLSearchParams(location.search).get('dragon') === 'ember'
          ? 'ember'
          : 'violet'
        : 'pegasus',
    )
    try {
      localStorage.setItem('creature', dragon ? 'dragon' : 'pegasus')
    } catch {
      /* storage unavailable */
    }
  }
  useLayoutEffect(() => {
    if (new URLSearchParams(location.search).get('dragon') === 'ember')
      setLook('ember')
    else
      try {
        if (localStorage.getItem('creature') === 'dragon') setLook('violet')
      } catch {
        /* storage unavailable */
      }
  }, [])
  useLayoutEffect(() => {
    document.documentElement.dataset.look = look
    return () => {
      delete document.documentElement.dataset.look
    }
  }, [look])
  const [paused, pause] = useState(false)
  const [current, mark] = useState('Home')
  useEffect(() => {
    setEnhanced(true)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const reset = () => {
      try {
        pause(media.matches || sessionStorage.getItem('motion') === 'off')
      } catch {
        pause(media.matches)
      }
    }
    reset()
    const update = () => {
      const edge =
        (document.querySelector('header')?.getBoundingClientRect().bottom ||
          0) + 35
      mark(
        sections
          .filter(
            (n) =>
              (document.querySelector(hash(n))?.getBoundingClientRect().top ??
                Infinity) <= edge,
          )
          .at(-1) || 'Home',
      )
    }
    update()
    addEventListener('hashchange', update)
    media.addEventListener('change', reset)
    addEventListener('scroll', update)
    addEventListener('resize', update)
    return () => {
      media.removeEventListener('change', reset)
      removeEventListener('hashchange', update)
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [])
  // Native fragment navigation can run before the static project details
  // collapse into the interactive list. Align before paint and again once
  // the browser has finished resolving the initial fragment.
  useLayoutEffect(() => {
    if (!enhanced || !sections.some((n) => hash(n) === location.hash)) return
    if (
      (
        performance.getEntriesByType?.(
          'navigation',
        )[0] as PerformanceNavigationTiming
      )?.type === 'back_forward'
    )
      return
    const fragment = location.hash
    const target = document.getElementById(fragment.slice(1))
    const align = () => {
      if (location.hash === fragment) target?.scrollIntoView?.()
    }
    align()
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(align)
    })
    const cancel = () => cancelAnimationFrame(frame)
    const inputs = ['wheel', 'touchstart', 'pointerdown', 'keydown']
    inputs.forEach((event) =>
      window.addEventListener(event, cancel, { passive: true }),
    )
    return () => {
      cancel()
      inputs.forEach((event) => window.removeEventListener(event, cancel))
    }
  }, [enhanced])

  useEffect(() => {
    if (paused || !enhanced || !('IntersectionObserver' in window)) return
    let cancelled = false,
      dispose: (() => void) | undefined
    const preload = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        preload.disconnect()
        import('./reveals').then(({ observeScenes }) => {
          if (!cancelled) dispose = observeScenes()
        })
      },
      { rootMargin: '480px 0px' },
    )
    document
      .querySelectorAll('main section:not(#top)')
      .forEach((section) => preload.observe(section))
    return () => {
      preload.disconnect()
      cancelled = true
      dispose?.()
    }
  }, [paused, enhanced])
  const nav = sections.slice(1).map((n) => (
    <a
      key={n}
      href={hash(n)}
      aria-label={n}
      aria-current={n === current ? 'location' : undefined}
    >
      <span>{n}</span>
    </a>
  ))
  return (
    <>
      <Starfield look={look} active={enhanced && !paused} />
      <a className="skip" href="#main-content">
        Skip to content
      </a>

      <header>
        <a
          className="brand"
          href="#top"
          aria-current={current === 'Home' ? 'location' : undefined}
        >
          {profile.name} {profile.surname}
        </a>
        {enhanced && (
          <div className="looks" role="group" aria-label="Portfolio appearance">
            <button
              aria-pressed={look === 'pegasus'}
              onClick={() => choose(false)}
            >
              Pegasus
            </button>
            <button
              aria-pressed={look !== 'pegasus'}
              onClick={() => choose(true)}
            >
              Dragon
            </button>
          </div>
        )}
        <nav aria-label="Sections">{nav}</nav>
        <div className="social">
          <a href={links.github} aria-label="GitHub">
            <Icon name="github" size={21} />
          </a>
          <a href={links.linkedin} aria-label="LinkedIn">
            <Icon name="linkedin" size={21} />
          </a>
          <a href={links.email} aria-label="Email">
            <Icon name="email" size={21} />
          </a>
        </div>
        <ResumeButton />
        {enhanced && (
          <button
            className="motion"
            aria-label={paused ? 'Resume motion' : 'Pause motion'}
            title={paused ? 'Resume motion' : 'Pause motion'}
            onClick={() => {
              pause(!paused)
              try {
                sessionStorage.setItem('motion', paused ? 'on' : 'off')
              } catch {
                /* storage disabled */
              }
            }}
          >
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        )}
        {enhanced && <Storm look={look} active={!paused} />}
      </header>
      <main
        data-moving={(enhanced && !paused) || undefined}
        id="main-content"
        tabIndex={-1}
      >
        <section id="top">
          <div className="intro">
            <h1>{profile.headline}</h1>
            <p>{profile.intro}</p>
            <ul>
              {profile.highlights.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="availability">{profile.opportunity}</p>
            <div className="actions">
              <ResumeButton />
              <a href={links.email}>
                <Icon name="email" />
                Email me
              </a>
            </div>
          </div>
          {Scene && <Scene look={look} active={enhanced && !paused} />}
          <ul className="stack" aria-label="Tech stack">
            {profile.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <Showcase enhanced={enhanced} skill={skill} />
        <section id="experience">
          <h2>Experience</h2>
          <Launch />
          <div className="timeline">
            {roles.map((job) => (
              <details
                id={'role-' + job.id}
                open={job.tools.includes(skill)}
                data-match={job.tools.includes(skill) || undefined}
                key={job.company}
              >
                <summary>
                  {job.company}
                  <span>{job.role}</span>
                  <small>{job.dates}</small>
                </summary>
                {job.location && <p>{job.location}</p>}
                {job.contributions.map((line) => (
                  <p key={line}>{line}</p>
                ))}
                <p>{job.tools.join(' · ')}</p>
                {job.url && (
                  <a className="brief" href={job.url}>
                    {job.company} website <Icon name="external" />
                  </a>
                )}
              </details>
            ))}
          </div>

          <BackgroundInfo enhanced={enhanced} onSkill={setSkill} />
        </section>
        <section id="about">
          <div className="bio">
            <div>
              <h2>About</h2>
              {profile.about.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <div className="interests">
                {['controller', 'ball', 'kick', 'pc'].map((id) => (
                  <Chart id={id} key={id} />
                ))}
              </div>
            </div>
            <figure className="portrait">
              <img
                src="/images/aarynjeet-beyblade.webp"
                loading="lazy"
                width="880"
                height="880"
                alt={profile.portraitAlt}
              />
              <figcaption>
                <details>
                  <summary>{profile.portraitLabel}</summary>
                  <p>{profile.portraitNote}</p>
                </details>
              </figcaption>
            </figure>
          </div>
          <Contact enhanced={enhanced}>
            {Scene && (
              <Scene look={look} active={enhanced && !paused} returning />
            )}
          </Contact>
          <footer id="resume">
            <ResumeLinks />
            <a href="#top">
              Back to top <Icon name="up" />
            </a>
          </footer>
        </section>
      </main>
    </>
  )
}
