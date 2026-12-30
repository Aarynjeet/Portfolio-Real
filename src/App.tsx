import { Launch, Chart } from './components/Launch'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Icon } from './components/Icon'
import { Contact } from './components/Contact'
import { site, roles, contact as links, certifications } from './data/site'
import { work, type Work } from './data/work'
const { profile } = site
import type { ComponentType } from 'react'
import { BackgroundInfo } from './components/BackgroundInfo'

const sections = [
  'Home',
  'About',
  'Experience',
  'Projects',
  'Skills',
  'Education',
  'Achievements',
  'Leadership',
  ...(certifications.length ? ['Certifications'] : []),
  'Contact',
  'Resume',
]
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
function Showcase({
  enhanced,
  classic,
  skill,
}: {
  skill: string
  enhanced: boolean
  classic: boolean
}) {
  const [filter, setFilter] = useState('All')
  const [list, setList] = useState(classic)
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
      <h2>
        Selected <em>projects</em>
      </h2>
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
            {!classic && !list && <Launch id={p.id} />}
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
function Portrait() {
  const [failed, fail] = useState(false)
  return (
    <span className="eclipse">
      {typeof __HAS_PORTRAIT__ !== 'undefined' &&
      __HAS_PORTRAIT__ &&
      !failed ? (
        <img
          src="/images/portrait.jpg"
          alt="Aarynjeet Gill"
          onError={() => fail(true)}
        />
      ) : (
        <svg viewBox="0 0 200 220" aria-hidden="true">
          <path
            fill="#081638"
            stroke="#5C93FF"
            d="M100 4 190 55V165L100 216 10 165V55Z"
          />
          <path
            fill="#1B4299"
            d="M37 179 46 151 77 132 78 114 67 92 66 65 80 45 107 38 130 54 135 78 129 102 120 116 122 132 155 151 163 179 100 215Z"
          />
          <path
            fill="#123075"
            d="M100 215 101 40 80 45 66 65 67 92 78 114 77 132 46 151 37 179Z"
          />
        </svg>
      )}
    </span>
  )
}
export default function App({
  classic = false,
  Scene,
}: {
  classic?: boolean
  Scene?: ComponentType<{ active: boolean; returning?: boolean }>
} = {}) {
  const [skill, setSkill] = useState('')
  const [enhanced, setEnhanced] = useState(false)
  const [paused, pause] = useState(false)
  const [current, mark] = useState('Home')
  const menu = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    setEnhanced(true)
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const reset = () => {
      if (classic) return
      try {
        pause(media.matches || sessionStorage.getItem('motion') === 'off')
      } catch {
        pause(media.matches)
      }
    }
    reset()
    const update = () => {
      const anchor = sections.find((n) => hash(n) === location.hash)
      const atEnd =
        scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      const target =
        anchor && document.querySelector(hash(anchor))?.getBoundingClientRect()
      const aligned =
        target &&
        target.top >= 0 &&
        (atEnd || target.top <= (classic ? 100 : 125))
      mark(
        scrollY < 2
          ? 'Home'
          : aligned
            ? anchor!
            : atEnd
              ? 'Resume'
              : sections
                  .filter(
                    (n) =>
                      (document.querySelector(hash(n))?.getBoundingClientRect()
                        .top ?? Infinity) <= Math.min(innerHeight * 0.32, 185),
                  )
                  .at(-1) || 'Home',
      )
    }
    update()
    addEventListener('hashchange', update)
    function dismiss(e: Event) {
      if (!menu.current?.open) return
      if (e instanceof KeyboardEvent) {
        if (e.key !== 'Escape') return
        menu.current.querySelector('summary')?.focus()
      } else if (menu.current.contains(e.target as Node)) return
      menu.current.open = false
    }
    media.addEventListener('change', reset)
    addEventListener('scroll', update)
    addEventListener('resize', update)
    addEventListener('keydown', dismiss)
    addEventListener('pointerdown', dismiss)
    return () => {
      media.removeEventListener('change', reset)
      removeEventListener('hashchange', update)
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
      removeEventListener('keydown', dismiss)
      removeEventListener('pointerdown', dismiss)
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
    if (classic || paused || !enhanced || !('IntersectionObserver' in window))
      return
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
      .querySelectorAll('main section:not(#top):not(#about)')
      .forEach((section) => preload.observe(section))
    return () => {
      preload.disconnect()
      cancelled = true
      dispose?.()
    }
  }, [classic, paused, enhanced])
  const nav = sections.map((n) => (
    <a
      key={n}
      href={hash(n)}
      aria-label={n}
      aria-current={n === current ? 'location' : undefined}
      onClick={() => {
        menu.current!.open = false
      }}
    >
      <span>{n}</span>
    </a>
  ))
  return (
    <>
      <a className="skip" href="#main-content">
        Skip to content
      </a>

      <header>
        <a href="#top" aria-label="Aarynjeet Gill home">
          <span className="eclipse">AG</span>
        </a>
        {classic && (
          <nav className="quick" aria-label="Quick links">
            <a href="#experience">Experience</a>
            <a href="#projects">Projects</a>
          </nav>
        )}
        {!classic && <span className="location">{current}</span>}
        <a href="#contact">Contact</a>
        <a href="#resume">Resume</a>
        <a
          className="switch"
          aria-label={classic ? 'Immersive View' : 'Classic View'}
          href={
            (classic ? '/' : '/classic') +
            (current === 'Home' ? '' : hash(current))
          }
        >
          {classic ? 'Immersive' : 'Classic'}
          <span> View</span>
        </a>
        {!classic && enhanced && (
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
        <details ref={menu}>
          <summary aria-label="Menu" className="round">
            <Icon name="menu" size={24} />
          </summary>
          <nav aria-label="Sections">{nav}</nav>
        </details>
      </header>

      <main
        data-moving={(enhanced && !classic && !paused) || undefined}
        id="main-content"
        tabIndex={-1}
      >
        <section id="top">
          <div>
            <h1>
              {profile.name} <em>{profile.surname}</em>
            </h1>
            <p className="discipline">
              {profile.discipline} <span>|</span> {site.education.school}
            </p>
            <p>{profile.intro}</p>
            <div className="actions">
              <a className="primary" href="#projects">
                View Projects <Icon name="arrow" size={22} />
              </a>
              <a href={links.github} aria-label="GitHub">
                <Icon name="github" size={24} />
                {classic && 'GitHub'}
              </a>
              <a href={links.linkedin} aria-label="LinkedIn">
                <Icon name="linkedin" size={24} />
                {classic && 'LinkedIn'}
              </a>
            </div>
          </div>
          {Scene && <Scene active={enhanced && !paused} />}
          {classic ? (
            <aside>
              <a href={links.email}>{links.email.slice(7)}</a>
              <a href={links.email + '?subject=Resume%20request'}>
                Request my resume <Icon name="arrow" />
              </a>
            </aside>
          ) : (
            <a href="#about" className="scroll">
              <Icon name="arrow" />
              Scroll to explore
            </a>
          )}
        </section>
        <section id="about">
          <div>
            <h2>
              About <em>me</em>
            </h2>
            {profile.about.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>{profile.outside}</p>
            {!classic && (
              <div className="interests">
                {['controller', 'ball', 'kick', 'pc'].map((id) => (
                  <Chart id={id} key={id} />
                ))}
              </div>
            )}
          </div>
          {!classic && <Portrait />}
        </section>
        <section id="experience">
          <h2>Experience</h2>
          {!classic && <Launch />}
          <div className="timeline">
            {roles.map((job) => (
              <details
                id={'role-' + job.id}
                open={classic || job.tools.includes(skill)}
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
          <details className="beyond">
            <summary>Beyond tech</summary>
            {site.beyond.map((job) => (
              <div key={job.id}>
                <h3>{job.company}</h3>
                <p>
                  {job.role} · {job.location} · {job.dates}
                </p>
                {job.contributions.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            ))}
          </details>
        </section>
        <Showcase enhanced={enhanced} classic={classic} skill={skill} />
        <BackgroundInfo
          classic={classic}
          enhanced={enhanced}
          onSkill={setSkill}
        />
        <Contact enhanced={enhanced}>
          {Scene && <Scene active={enhanced && !paused} returning />}
        </Contact>
        <section id="resume">
          <h2>Resume</h2>
          {typeof __PUBLIC_RESUME__ !== 'undefined' && __PUBLIC_RESUME__ ? (
            <>
              <a className="brief" href="/resume.pdf">
                View Resume
              </a>
              <a className="brief" href="/resume.pdf" download>
                Download Resume
              </a>
            </>
          ) : (
            <a
              className="brief"
              href={links.email + '?subject=Resume%20request'}
            >
              Request my resume <Icon name="email" />
            </a>
          )}
          <a href="#top">
            Back to top <Icon name="up" />
          </a>
        </section>
      </main>
    </>
  )
}
