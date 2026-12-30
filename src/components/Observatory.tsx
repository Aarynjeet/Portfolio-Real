import { site } from '../data/site'

export function Moons() {
  const [first, last] = site.education.dates
    .split(' – ')
    .map((date) => new Date('1 ' + date))
  const current = new Date()
  const year = Math.min(
    last.getFullYear(),
    Math.max(first.getFullYear(), current.getFullYear()),
  )
  const count = last.getFullYear() - first.getFullYear() + 1
  return (
    <ol className="phases" aria-label="Degree timeline">
      {Array.from({ length: count }, (_, i) => {
        const y = first.getFullYear() + i
        const phase = (i + 1) / count
        const lit =
          'M40 5A35 35 0 0 1 40 75A' +
          Math.abs(35 - 70 * phase) +
          ' 35 0 0 ' +
          (phase > 0.5 ? 1 : 0) +
          ' 40 5Z'
        return (
          <li key={y} aria-current={y === year ? 'date' : undefined}>
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="35" fill="#161C26" stroke="#687286" />
              <path fill="#EEF1F7" d={lit} />
              <clipPath id={'lit-' + y}>
                <path d={lit} />
              </clipPath>
              <g clipPath={'url(#lit-' + y + ')'} fill="#B1B8C1">
                <circle cx="59" cy="30" r="6" />
                <circle cx="66" cy="45" r="3" />
                <circle cx="47" cy="57" r="5" />
                <circle cx="36" cy="17" r="3" />
                <circle cx="22" cy="42" r="7" />
                <circle cx="31" cy="54" r="2.5" />
              </g>
              {y === year && (
                <circle
                  cx="40"
                  cy="40"
                  r="39"
                  fill="none"
                  stroke="#5C93FF"
                  strokeWidth="2"
                />
              )}
            </svg>
            {y}
            {y === year &&
              current >= first &&
              current.getTime() <
                new Date(last.getFullYear(), last.getMonth() + 1).getTime() && (
                <small>Now</small>
              )}
          </li>
        )
      })}
    </ol>
  )
}

export function Nova() {
  return (
    <svg aria-hidden="true" className="nova" viewBox="-150 -140 300 280">
      {Array.from({ length: 48 }, (_, i) => {
        const end = 66 + Math.sin(i * 48) * 32 + (i % 4 ? 0 : 34)
        return (
          <g key={i} transform={'rotate(' + i * 7.5 + ')'}>
            <path
              stroke={i % 6 ? '#5C93FF' : '#EEF1F7'}
              d={'M0 15V' + end}
              strokeWidth={i % 4 ? 0.6 : 1.6}
            />
            <circle cy={end + 5} r={i % 4 ? 1.2 : 2.7} fill="#EEF1F7" />
          </g>
        )
      })}
      <circle r="14" fill="#EEF1F7" />
    </svg>
  )
}
