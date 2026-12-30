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
        const phase = i / (count - 1)
        return (
          <li key={y} aria-current={y === year ? 'date' : undefined}>
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r="35" fill="#081638" stroke="#5C93FF" />
              <path
                fill={year >= y ? '#EEF1F7' : '#1B4299'}
                d={
                  'M40 5A35 35 0 0 1 40 75A' +
                  Math.abs(35 - 70 * phase) +
                  ' 35 0 0 ' +
                  (phase > 0.5 ? 1 : 0) +
                  ' 40 5Z'
                }
              />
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
