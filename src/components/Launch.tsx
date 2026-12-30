const charts: Record<string, string[]> = {
  volunteerflow: [
    '12,54 36,21 60,39 84,21 108,54 60,88 12,54',
    '36,21 44,60 60,88 76,60 84,21',
    '44,60 60,39 76,60',
  ],
  circumplex: [
    '60,6 94,19 105,50 94,81 60,94 26,81 15,50 26,19 60,6',
    '26,19 60,50 94,81',
    '26,81 60,50 94,19',
    '60,6 60,50 60,94',
  ],
  agriculture: [
    '15,84 35,38 68,22 104,12 94,58 56,79 15,84',
    '15,84 55,55 104,12',
    '35,38 55,55 94,58',
    '68,22 76,36 84,68',
  ],
  mathemagic: [
    '9,71 33,25 60,71 87,25 111,71 9,71',
    '33,25 87,25 60,9 33,25',
    '33,25 60,92 87,25',
  ],
  portfolio: [
    '8,64 29,44 45,54 70,41 86,17 109,28 96,40 86,17',
    '29,44 55,10 70,41 45,54 34,89',
    '70,41 83,59 102,80',
  ],
  coursework: ['36,19 9,49 36,80', '85,19 111,49 85,80', '71,9 59,51 47,91'],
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
  const paths = charts[id] ?? charts.portfolio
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
          <circle key={p} cx={x} cy={y} r={i % 4 ? 1.65 : 2.9} fill="#EEF1F7" />
        )
      })}
    </svg>
  )
}
export function Launch({ id }: { id?: string }) {
  return (
    <div aria-hidden="true" className={id ? 'launch' : 'carve'}>
      <svg viewBox="0 0 260 170" className="rotor">
        <path
          className="orbit"
          d="M130 151a112 15 0 1 0 -1 0Q6 151 6 170"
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
      {id && <Chart id={id} />}
    </div>
  )
}
