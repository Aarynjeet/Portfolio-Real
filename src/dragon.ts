// Stations are x, height, depth, radius in profile and radius across the body.
export function stormFlyer(t: number) {
  const { sin, cos } = Math
  const faces: { p: number[][]; wing?: boolean; light?: boolean }[] = [],
    joints: number[][] = []
  const beat = t * 3.5,
    lift = sin(beat - 0.8) * 9
  function tube(st: number[][], n = 6) {
    const rings = st.map(([x, y, z, r, w], i) => {
      const a = st[Math.max(0, i - 1)],
        b = st[Math.min(st.length - 1, i + 1)]
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0])
      return Array.from({ length: n }, (_, k) => {
        const q = (2 * Math.PI * k) / n
        return [
          x - r * sin(angle) * cos(q),
          y + r * cos(angle) * cos(q),
          z + w * sin(q),
        ]
      })
    })
    rings.slice(1).forEach((ring, i) =>
      ring.forEach((p, k) => {
        const j = (k + 1) % n
        faces.push({ p: [rings[i][k], p, ring[j], rings[i][j]] })
      }),
    )
    faces.push({ p: rings[0] }, { p: rings.at(-1)! })
  }
  const spine = [
    [-230, 29, 1],
    [-222, -9, 5],
    [-204, -38, 8],
    [-172, -55, 10],
    [-137, -52, 12],
    [-103, -31, 15],
    [-76, -5, 21],
    [-42, 9, 31],
    [0, 7, 32],
    [40, 15, 43],
    [68, 33, 33],
    [78, 58, 24],
    [76, 85, 19],
    [82, 110, 17],
    [101, 127, 18],
    [120, 131, 19],
  ].map(([x, y, r], i) => {
    const wave = Math.max(0, 7 - i)
    return [
      x,
      y +
        lift +
        wave * 4 * sin(t * 2.2 + i * 0.56) +
        Math.max(0, i - 10) * 2 * sin(t * 2 - i * 0.28),
      wave * 6 * cos(t * 2 + i * 0.5),
      r,
      r * 0.83,
    ]
  })
  tube(spine, 8)
  for (let i = 1; i < 15; i++) {
    const [x, y, z, r] = spine[i],
      s = i < 7 ? -0.65 : 1
    joints.push([x, y + s * r, z])
    if (i === 7 || i === 8) continue
    const h = i < 7 ? 7 : 16
    tube(
      [
        [x, y + s * r * 0.7, z, h * 0.45, 5],
        [x - h, y + s * (r + h), z, 0.3, 0.3],
      ],
      4,
    )
  }
  const Y = spine[15][1]
  tube(
    [
      [97, Y - 3, 0, 16, 17],
      [119, Y + 3, 0, 26, 25],
      [140, Y, 0, 20, 20],
      [162, Y - 8, 0, 11, 15],
      [181, Y - 9, 0, 9, 11],
    ],
    8,
  )
  tube([
    [120, Y - 10, 0, 12, 17],
    [144, Y - 23, 0, 7, 13],
    [173, Y - 28 + sin(t * 2) * 2, 0, 3, 8],
  ])
  for (const side of [-1, 1]) {
    const z = side * 17
    tube([
      [114, Y + 14, z, 10, 9],
      [92, Y + 33, z * 1.5, 7, 6],
      [57, Y + 51, z * 2, 0.4, 0.4],
    ])
    tube(
      [
        [124, Y, z, 12, 10],
        [91, Y + 3, z * 2, 7, 5],
        [66, Y + 17, z * 2.5, 0.2, 0.2],
      ],
      4,
    )
    faces.push({
      p: [
        [119, Y + 14, side * 28],
        [147, Y + 5, side * 23],
        [134, Y, side * 29],
      ],
      light: true,
    })
    for (const x of [151, 165])
      tube(
        [
          [x, Y - 15, side * 10, 3, 3],
          [x - 2, Y - 23, side * 10, 0.1, 0.1],
        ],
        4,
      )
    joints.push([57, Y + 51, z * 2], [178, Y - 6, side * 10])
    const knee = side * 28 + sin(beat - 0.9) * 5
    const foot = -84 + knee
    tube([
      [-42, lift + 4, z, 22, 18],
      [-28 + knee, lift - 28, z * 1.9, 19, 14],
      [foot, lift - 57, z * 2, 8, 8],
      [foot + 6, lift - 80, z * 2, 7, 6],
    ])
    for (const d of [-1, 0, 1])
      tube(
        [
          [foot + 5, lift - 79, z * 2, 6, 5],
          [foot + 20, lift - 82, z * 2 + d * 8, 4, 3],
          [foot + 22, lift - 93, z * 2 + d * 10, 0.2, 0.2],
        ],
        4,
      )
    joints.push([foot, lift - 57, z * 2], [foot + 6, lift - 80, z * 2])
    // The wrist leads the outer fingers. Membrane panels bow under load.
    function wing(x: number, y: number, span: number, lag = 0) {
      const a = 0.78 + 0.38 * cos(beat - lag)
      return [x, 35 + lift + y + sin(a) * span, side * (18 + cos(a) * span)]
    }
    const root = wing(35, 0, 0),
      elbow = wing(-34, 16, 60, 0.22),
      wrist = wing(-6, 75, 128, 0.44)
    const tips = [
      wing(-105, 54, 227, 0.72),
      wing(-178, 12, 196, 0.89),
      wing(-221, -22, 137, 1),
      wing(-176, -45, 77, 1.1),
      wing(-89, -30, 36, 1),
      wing(-35, -14, 0),
    ]
    faces.push(
      { p: [root, elbow, wrist], wing: true },
      { p: [root, wrist, tips[5]], wing: true },
    )
    tips.slice(1).forEach((p, i) => {
      const prev = tips[i]
      const notch = p.map(
        (v, k) =>
          0.37 * (v + prev[k]) + 0.26 * wrist[k] + (k === 2 ? side * 17 : 0),
      )
      faces.push(
        { p: [wrist, prev, notch], wing: true },
        { p: [wrist, notch, p], wing: true },
      )
    })
    tube(
      [
        [...root, 13, 10],
        [...elbow, 9, 8],
        [...wrist, 6, 6],
        [...tips[0], 0.2, 0.2],
      ],
      5,
    )
    joints.push(elbow, wrist, ...tips)
  }
  return { faces, joints, forefeet: [spine[0]] }
}
