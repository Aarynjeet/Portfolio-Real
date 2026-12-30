import { Moons, Nova, Binary } from './Observatory'
import { useEffect, useState } from 'react'
import { certifications, roles, site } from '../data/site'
import { work } from '../data/work'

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
        <h2>Technical skills</h2>
        {enhanced && <p>Choose a skill to see where I used it.</p>}
        <div className="atlas">
          <dl>
            {site.skills.map((group, index) => (
              <div key={group.name} id={'group-' + index}>
                <dt>{group.name}</dt>
                <dd>
                  {group.items.map((item) =>
                    enhanced ? (
                      <button
                        type="button"
                        key={item}
                        aria-pressed={item === skill}
                        onClick={() => {
                          const next = skill === item ? '' : item
                          setSkill(next)
                          onSkill(next)
                        }}
                      >
                        {item}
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
        {!classic && <Binary />}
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
