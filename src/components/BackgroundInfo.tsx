import { useState } from 'react'
import { certifications, roles, site } from '../data/site'
import { work } from '../data/work'

export function BackgroundInfo({
  enhanced,
  onSkill,
}: {
  enhanced: boolean
  onSkill: (skill: string) => void
}) {
  const [skill, setSkill] = useState('')
  const school = site.education
  const leadership = roles.find((job) => job.id === 'afi')
  const award = site.achievement
  const matches = skill
    ? [...roles, ...work].filter((item) => item.tools.includes(skill))
    : []
  return (
    <>
      <section id="skills">
        <h2>Technical skills</h2>
        {enhanced && <p>Choose a skill to see where I used it.</p>}
        <dl>
          {site.skills.map((group) => (
            <div key={group.name}>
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
            </div>
          ))}
        </dl>
        {enhanced && (
          <div className="evidence" aria-live="polite">
            {skill && (
              <>
                <strong>{skill}</strong>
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
        )}
      </section>
      <section id="education">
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
      </section>
      <section id="achievements">
        <h2>Achievements</h2>
        <div>
          <h3>{award.issuer}</h3>
          <p>{award.title}</p>
          <p>{award.description}</p>
          <details>
            <summary>Team entry and verification</summary>
            <p>Bridging Earth and the Cosmos with Sustainable Agriculture</p>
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
      </section>
      <section id="leadership">
        <h2>Leadership</h2>
        <div>
          <h3>{site.leadership.organization}</h3>
          <p>
            {leadership?.role} · {leadership?.dates}
          </p>
          <p>{site.leadership.description}</p>
        </div>
      </section>
      {certifications.length > 0 && (
        <section id="certifications">
          <h2>Certifications</h2>
          {certifications.map((c) => (
            <div key={c.name}>
              <h3>{c.name}</h3>
              <p>
                {c.issuer} · Issued {c.issued}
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
