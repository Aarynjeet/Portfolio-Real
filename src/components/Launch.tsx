const charts: Record<string, string[]> = {
  controller: [
    '9,78 20,31 36,23 48,31 72,31 84,23 100,31 111,78 96,83 78,63 42,63 24,83 9,78',
    '26,46 43,46',
    '34,38 34,54',
    '80,48 89,40',
  ],
  ball: [
    '60,6 87,15 105,46 94,78 60,94 26,78 15,46 33,15 60,6',
    '60,6 60,29 82,46 72,68 48,68 38,46 60,29',
    '38,46 15,46',
    '82,46 105,46',
    '72,68 94,78',
    '48,68 26,78',
  ],
  kick: [
    '35,13 43,9 50,16 43,24 35,13',
    '43,24 56,43 69,56 84,39 108,19',
    '69,56 51,72 47,93 35,93',
    '22,52 35,36 56,43 70,28 65,19',
  ],
  pc: [
    '16,20 75,20 75,67 16,67 16,20',
    '45,67 45,80',
    '28,80 62,80',
    '86,13 106,13 106,80 86,80 86,13',
    '94,28 99,28',
    '94,64 99,64',
  ],
}
export function Chart({ id }: { id: string }) {
  const paths = charts[id]
  return (
    <svg viewBox="0 0 120 100" className="chart" aria-hidden="true">
      {paths.map((points) => (
        <polyline
          key={points}
          points={points}
          fill="none"
          stroke="#5C93FF"
          strokeWidth="1"
          pathLength="1"
        />
      ))}
      {[...new Set(paths.join(' ').split(' '))].map((p, i) => {
        const [x, y] = p.split(',')
        return (
          <circle
            key={p}
            cx={x}
            cy={y}
            r={i % 4 ? 1.55 : 2.6}
            fill="#EEF1F7"
          />
        )
      })}
    </svg>
  )
}
export function Launch({ projects = false }: { projects?: boolean }) {
  return (
    <div aria-hidden="true" className={projects ? 'project-launch' : 'carve'}>
      <svg viewBox="0 0 260 170" className="rotor">
        <path
          className="orbit"
          d={
            projects
              ? 'M130 151a112 15 0 1 0 -1 0'
              : 'M130 151a112 15 0 1 0 -1 0Q6 151 6 170'
          }
          fill="none"
          stroke="#5C93FF"
          strokeWidth="2"
          pathLength="1"
        />
        <g className="top">
          <path
            fill="#123075"
            stroke="#5C93FF"
            d="M56 68 93 109 121 117 130 136 139 117 167 109 204 68Z"
          />
          <path fill="#2A59C0" d="M88 75 115 108 130 112 146 108 172 75Z" />
          <ellipse
            cx="130"
            cy="67"
            rx="77"
            ry="34"
            fill="#081638"
            stroke="#5C93FF"
            strokeWidth="3"
          />
          <g transform="translate(130 60) scale(1 .43)">
            <circle r="76" fill="#0C2255" stroke="#5C93FF" strokeWidth="3" />
            <g className="blades">
              {Array.from({ length: 6 }, (_, i) => (
                <g key={i} transform={'rotate(' + i * 60 + ')'}>
                  <path
                    fill="#1B4299"
                    stroke="#5C93FF"
                    strokeWidth="2"
                    d="M20 4 52 -35 84 -19 53 -10 39 16Z"
                  />
                  <path fill="#EEF1F7" d="M32 2 54 -24 66 -20 50 -15Z" />
                </g>
              ))}
            </g>
            <circle r="26" fill="#02050D" stroke="#EEF1F7" strokeWidth="3" />
            <circle r="15" fill="#5C93FF" />
          </g>
        </g>
      </svg>
    </div>
  )
}
