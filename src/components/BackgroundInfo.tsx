import { Space } from './Space'
import { Moons, Nova } from './Observatory'
import { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { certifications, roles, site } from '../data/site'
import { work } from '../data/work'

// Draw in CSS pixels so paths stay aligned after font changes, zoom and wrapping.
function StarPaths({ skill }: { skill: string }) {
  const ref = useRef<SVGSVGElement>(null)
  useLayoutEffect(() => {
    const svg = ref.current!,
      atlas = svg.parentElement!
    const groups = Array.from(atlas.querySelectorAll('dl > div'))
    const edges = svg.querySelector('g')!,
      links = svg.querySelector('g:last-child')!
    let selected: HTMLElement | null = null,
      frame = 0
    function point(node: Element, base: DOMRect) {
      const rect = node.getBoundingClientRect()
      return [
        rect.left - base.left + rect.width / 2,
        rect.top - base.top + rect.height / 2,
      ]
    }
    let channel = 0
    function drawLinks() {
      frame = 0
      if (!selected) return
      const base = svg.getBoundingClientRect()
      const [x, y] = point(selected, base)
      const rail =
        atlas.querySelector('dl')!.getBoundingClientRect().right -
        base.left +
        20
      atlas.querySelectorAll('.evidence a').forEach((a, i) => {
        const rect = a.getBoundingClientRect()
        const endX = rect.left - base.left + 7,
          endY = rect.top - base.top + rect.height / 2
        const bend =
          Math.sign(endY - channel) * Math.min(20, Math.abs(endY - channel) / 2)
        const path =
          links.children[i] ??
          links.appendChild(document.createElementNS(svg.namespaceURI!, 'path'))
        path.setAttribute('pathLength', '1')
        path.setAttribute(
          'd',
          `M${x} ${y} Q${x} ${channel} ${x + 20} ${channel} H${rail - 20} Q${rail} ${channel} ${rail} ${channel + bend} V${endY - bend} Q${rail} ${endY} ${endX} ${endY}`,
        )
      })
    }
    function draw() {
      edges.replaceChildren()
      const base = svg.getBoundingClientRect()
      groups.forEach((group, index) => {
        const nodes = Array.from(group.querySelectorAll<HTMLElement>('.star'))
        const positions = nodes.map((node) => point(node, base))
        const active = group.querySelector<HTMLElement>(
          '[aria-pressed=true] .star',
        )
        if (active) {
          selected = active
          const row = active.parentElement!.offsetTop
          channel =
            Math.min(
              ...positions
                .filter((_, i) => nodes[i].parentElement!.offsetTop === row)
                .map((p) => p[1]),
            ) - 18
        }
        // Join nearby stars with a minimum spanning tree. No cross-discipline edges.
        const connected = new Set([index % nodes.length])
        while (connected.size < nodes.length) {
          let best = Infinity,
            from = 0,
            to = 0
          for (const i of connected)
            positions.forEach(([x, y], j) => {
              if (connected.has(j)) return
              const distance = Math.hypot(
                x - positions[i][0],
                y - positions[i][1],
              )
              if (distance < best) {
                best = distance
                from = i
                to = j
              }
            })
          const line = document.createElementNS(
            'http://www.w3.org/2000/svg',
            'path',
          )
          line.setAttribute(
            'd',
            'M' + positions[from].join(' ') + 'L' + positions[to].join(' '),
          )
          if (active) line.setAttribute('class', 'lit')
          edges.appendChild(line)
          connected.add(to)
        }
      })
      drawLinks()
    }
    const scroll = () => {
      if (!frame && selected) frame = requestAnimationFrame(drawLinks)
    }
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(draw)
    observer.observe(atlas)
    groups.forEach((group) => observer.observe(group))
    draw()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', scroll)
    }
  }, [skill])
  return (
    <svg className="star-paths" ref={ref} aria-hidden="true">
      <g />
      <g key={skill} className="connections" />
    </svg>
  )
}

export function BackgroundInfo({
  enhanced,
  classic,
  onSkill,
}: {
  classic: boolean
  enhanced: boolean
  onSkill: (skill: string) => void
}) {
  const [skill, setSkill] = useState('')
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    const media = matchMedia('(max-width:950px)')
    const update = () => setCompact(media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const school = site.education
  const leadership = roles.find((job) => job.id === 'afi')
  const award = site.achievement
  const matches = skill
    ? [...roles, ...work].filter((item) => item.tools.includes(skill))
    : []
  const evidence = enhanced && (
    <div className="evidence" aria-live="polite">
      {!classic && !skill && (
        <nav className="idle" aria-label="Jump to a skill group">
          {site.skills.map((group, i) => (
            <a key={group.name} href={'#group-' + i}>
              <svg aria-hidden="true" viewBox="0 0 160 86">
                {group.items.map((item, k) => {
                  const angle = k * 2.4 + i
                  const r = 9 * Math.sqrt(k)
                  return (
                    <circle
                      key={item}
                      cx={80 + Math.sin(angle) * r * 1.65}
                      cy={43 + Math.cos(angle) * r}
                      r={k % 3 ? 1.9 : 3.4}
                      fill={k % 3 ? '#5C93FF' : '#EEF1F7'}
                    />
                  )
                })}
              </svg>
              {group.name}
            </a>
          ))}
        </nav>
      )}
      {skill && (
        <>
          <strong>{skill}</strong>
          {!matches.length && <p>No project or role listed for this skill.</p>}
          {matches.map((item) =>
            'company' in item ? (
              <a
                key={item.id}
                href={'#role-' + item.id}
                onClick={() => {
                  const d = document.getElementById(
                    'role-' + item.id,
                  ) as HTMLDetailsElement
                  d.open = true
                }}
              >
                {item.company}
              </a>
            ) : (
              <a
                key={item.id}
                href={'#project-' + item.id}
                onClick={(e) => {
                  if (e.ctrlKey || e.metaKey || e.shiftKey) return
                  e.preventDefault()
                  e.currentTarget.focus({ preventScroll: true })
                  history.pushState(
                    { fromSkill: true },
                    '',
                    e.currentTarget.hash,
                  )
                  window.dispatchEvent(new HashChangeEvent('hashchange'))
                }}
              >
                {item.title}
              </a>
            ),
          )}
        </>
      )}
    </div>
  )
  return (
    <>
      <section id="skills">
        {!classic && <Space object="horizon" />}
        <h2>Technical skills</h2>
        {enhanced && <p>Choose a skill to see where I used it.</p>}
        <div className="atlas">
          {!compact && !classic && enhanced && <StarPaths skill={skill} />}
          <dl>
            {site.skills.map((group, index) => (
              <div key={group.name} id={'group-' + index}>
                <dt>{group.name}</dt>
                <dd>
                  {group.items.map((item, k) =>
                    enhanced ? (
                      <button
                        type="button"
                        style={
                          !classic && !compact
                            ? {
                                transform:
                                  'translate(' +
                                  Math.round(Math.sin(2.42 * k + index) * 8) +
                                  '%, ' +
                                  Math.round(Math.cos(k * 2.2 + index) * 16) +
                                  'px)',
                              }
                            : undefined
                        }
                        key={item}
                        aria-pressed={item === skill}
                        onClick={() => {
                          const next = skill === item ? '' : item
                          setSkill(next)
                          onSkill(next)
                        }}
                      >
                        {!classic && !compact && (
                          <i aria-hidden="true" className="star" />
                        )}
                        <span>{item}</span>
                      </button>
                    ) : (
                      <span key={item}>{item} </span>
                    ),
                  )}
                </dd>
                {compact && group.items.includes(skill) && <dd>{evidence}</dd>}
              </div>
            ))}
          </dl>
          {(!compact || !skill) && evidence}
        </div>
      </section>
      <section id="education" className="arrival">
        <h2>Education</h2>
        <div>
          <h3>{school.school}</h3>
          <p>
            {school.degree}, {school.program}
          </p>
          <p>
            {school.location} · {school.dates} · {school.graduation}
          </p>
        </div>
        {!classic && <Moons />}
      </section>
      <section id="achievements" className="arrival">
        <h2>Achievements</h2>
        <div>
          <h3>{award.issuer}</h3>
          <p className="prize">{award.title}</p>
          <p>{award.description}</p>
          <details>
            <summary>Team entry and verification</summary>
            <p>{award.entry}</p>
            <a className="brief" href={award.url}>
              Official results
            </a>
            <a
              className="brief"
              href={work.find((item) => item.id === 'agriculture')?.live}
            >
              Team report (PDF)
            </a>
          </details>
        </div>
        {!classic && <Nova />}
      </section>
      <section id="leadership" className="arrival">
        <h2>Leadership</h2>
        <div>
          <h3>{site.leadership.organization}</h3>
          <p>
            {leadership?.role} · {leadership?.dates}
          </p>
          <p>{site.leadership.description}</p>
        </div>
        {!classic && <Space object="galaxies" />}
      </section>
      {certifications.length > 0 && (
        <section id="certifications">
          <h2>Certifications</h2>
          {certifications.map((c) => (
            <div key={c.name}>
              <h3>{c.name}</h3>
              <p>
                {c.issuer}
                {c.issued && ' · Issued ' + c.issued}
                {c.expires && ' · Expires ' + c.expires}
              </p>
              {c.credential && <p>Credential ID {c.credential}</p>}
              {c.url && <a href={c.url}>Verify credential</a>}
              {c.image && (
                <img
                  loading="lazy"
                  width="300"
                  height="210"
                  src={'/images/' + c.image}
                  alt={c.name + ' certificate'}
                />
              )}
            </div>
          ))}
        </section>
      )}
    </>
  )
}
