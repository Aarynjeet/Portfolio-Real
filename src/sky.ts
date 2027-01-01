import { stormFlyer } from './dragon'
import { accent, shades, type Look } from './look'
function horse(t: number, brake: number) {
  const faces: { p: number[][]; wing?: boolean }[] = [],
    joints: number[][] = []
  const tube = (st: number[][], n: number) => {
    const rings = st.map(([x, y, z, ry, rz], i) => {
      const a = st[Math.max(0, i - 1)],
        b = st[Math.min(st.length - 1, i + 1)]
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1
      return Array.from({ length: n }, (_, k) => {
        const q = (k / n) * Math.PI * 2
        return [
          x - (dy / l) * Math.cos(q) * ry,
          y + (dx / l) * Math.cos(q) * ry,
          z + Math.sin(q) * rz,
        ]
      })
    })
    for (let i = 0; i < rings.length - 1; i++)
      for (let k = 0; k < n; k++)
        faces.push({
          p: [
            rings[i][k],
            rings[i + 1][k],
            rings[i + 1][(k + 1) % n],
            rings[i][(k + 1) % n],
          ],
        })
    faces.push({ p: rings[0] }, { p: rings[rings.length - 1] })
    st.forEach((s) => joints.push([s[0], s[1], s[2] + s[4]]))
  }
  const bob = Math.sin(t * 2 + 1) * 6
  const at = (x: number, y: number, z: number, ry: number, rz: number) => [
    x,
    y + bob,
    z,
    ry,
    rz,
  ]
  tube(
    [
      at(-92, 14, 0, 14, 12),
      at(-68, 14, 0, 34, 27),
      at(-28, 2, 0, 29, 24),
      at(14, -1, 0, 35, 28),
      at(52, 6, 0, 39, 26),
      at(78, 14, 0, 22, 16),
    ],
    8,
  )
  tube(
    [
      at(52, 22, 0, 28, 16),
      at(78, 52, 0, 20, 12),
      at(96, 80, 0, 14, 9),
      at(106, 96, 0, 11, 8),
    ],
    6,
  )
  tube(
    [
      at(98, 100, 0, 12, 10),
      at(122, 90, 0, 14, 10),
      at(140, 72, 0, 8, 7),
      at(154, 60, 0, 6, 5),
    ],
    6,
  )
  ;[-7, 7].forEach((z) =>
    faces.push({
      p: [
        [98, 108 + bob, z],
        [96, 132 + bob, z * 1.5],
        [110, 109 + bob, z],
      ],
    }),
  )

  const forefeet: number[][] = []
  const leg = (
    x: number,
    y: number,
    z: number,
    phase: number,
    hind: boolean,
  ) => {
    const p = t + phase,
      s = Math.sin(p),
      c = (1 - brake) * Math.max(0, Math.cos(p))
    const a1 =
      ((hind ? 0.15 : 0.1) + 0.75 * s) * (1 - brake) +
      brake * (hind ? 1.1 : 0.75 + z * 0.009)
    const a2 = hind ? a1 - 0.8 - 0.6 * c : a1 - 1.6 * c
    const a3 = a2 + 0.45 - 0.6 * c
    let px = x,
      py = y + bob
    const st = [[px, py, z, hind ? 16 : 13, 9]]
    ;[
      [a1, 46, 8],
      [a2, 44, 4.5],
      [a3, 17, 4],
    ].forEach(([a, len, r]) => {
      px += Math.sin(a) * len
      py -= Math.cos(a) * len
      st.push([px, py, z, r, r])
    })
    st.push([px + Math.sin(a3) * 8, py - Math.cos(a3) * 8, z, 7, 6])
    if (!hind) forefeet.push(st.at(-1)!.slice(0, 3))
    tube(st, 5)
  }
  leg(-66, 4, -19, 0.6, true)
  leg(-66, 4, 19, 0, true)
  leg(56, -6, -18, 3.3, false)
  leg(56, -6, 18, 2.7, false)
  ;[-1, 1].forEach((side) => {
    const w = (x: number, s: number) => {
      const phi =
        (0.55 + 0.6 * Math.sin(t - s * 0.008)) * (1 - brake) +
        brake * (1.06 - s * 0.0015)
      return [x, 30 + bob + Math.sin(phi) * s, side * (20 + Math.cos(phi) * s)]
    }
    const lead = [w(44, 0), w(36, 55), w(12, 115), w(-30, 165), w(-90, 205)]
    const trail = [w(-18, 0), w(-58, 40), w(-88, 82), w(-116, 128), w(-90, 205)]
    for (let i = 0; i < 4; i++) {
      faces.push({ p: [lead[i], lead[i + 1], trail[i]], wing: true })
      if (i < 3)
        faces.push({ p: [trail[i], lead[i + 1], trail[i + 1]], wing: true })
      joints.push(lead[i + 1], trail[i])
    }
  })

  for (let j = -2; j <= 2; j++) {
    const z = j * 6,
      wave = (d: number) => Math.sin(t - d * 0.035 + j) * d * 0.14
    faces.push({
      p: [
        [-88, 24 + bob, z * 0.4],
        [-135, 32 + bob + wave(45), z],
        [-185 - Math.abs(j) * 8, 8 + bob + wave(100) - j * 7, z * 1.8],
        [-132, 14 + bob + wave(45), z],
      ],
      wing: true,
    })
    const mx = 100 - (j + 2) * 11,
      my = 108 - (j + 2) * 17
    faces.push({
      p: [
        [mx, my + bob, 0],
        [mx - 38, my + 10 + bob + wave(60), z],
        [mx - 10, my - 16 + bob, 0],
      ],
      wing: true,
    })
  }
  return { faces, joints, forefeet }
}

const random = (i: number) => {
  const x = Math.sin(i * 12.9) * 43758.5453
  return x - Math.floor(x)
}
export function stars(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  time: number,
) {
  for (let i = 1; i < (W < 500 ? 95 : 260); i++) {
    const r = 0.45 + random(i * 7) * 1.3
    g.globalAlpha = 0.25 + 0.6 * random(i * 8)
    g.fillStyle = '#EEF1F7'
    g.fillRect(
      ((((random(i) - time * 0.012 * r) % 1) + 1) % 1) * W,
      random(i * 3) * H,
      r,
      r,
    )
  }
  g.globalAlpha = 1
}
export function creature(
  g: CanvasRenderingContext2D,
  time: number,
  scale: number,
  ry: number,
  assembly = 1,
  brake = 0,
  fade = 1,
  flight = false,
  look: Look = 'pegasus',
) {
  const dragon = look !== 'pegasus'
  const cs = Math.cos(ry),
    sn = Math.sin(ry)
  const project = ([x, y, z]: number[]) => {
    const X = x * cs + z * sn,
      Z = -x * sn + z * cs
    const Y = y * 0.985 - Z * 0.17,
      D = Z * 0.985 + y * 0.17
    const focal = dragon ? 1650 : 800
    const k = focal / (focal - D)
    return [X * k * scale, -(Y - (dragon ? 101 : 25)) * k * scale, D, X, Y]
  }
  const { faces, joints, forefeet } = dragon
    ? stormFlyer(time)
    : horse(time * 7, brake)
  if (assembly > 0.45)
    faces
      .map((f) => ({
        q: f.p.map(project),
        wing: f.wing,
        light: 'light' in f && f.light,
      }))
      .map((f) => ({ ...f, z: f.q.reduce((a, p) => a + p[2], 0) / f.q.length }))
      .sort((a, b) => a.z - b.z)
      .forEach((f) => {
        const [a, b, c] = f.q
        const u = [b[3] - a[3], b[4] - a[4], b[2] - a[2]],
          v = [c[3] - a[3], c[4] - a[4], c[2] - a[2]]
        const n = [
          u[1] * v[2] - u[2] * v[1],
          u[2] * v[0] - u[0] * v[2],
          u[0] * v[1] - u[1] * v[0],
        ]
        const lit =
          Math.abs(n[0] * 0.35 + n[1] * 0.6 + n[2] * 0.72) /
          (Math.hypot(...n) || 1)

        g.beginPath()
        f.q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])))
        g.closePath()
        g.globalAlpha =
          (f.wing ? 0.72 : 1) * Math.max(0, (assembly - 0.7) / 0.3) * fade
        g.fillStyle = f.light
          ? '#ffffff'
          : shades[look][Math.min(4, Math.floor(lit * 5))]
        g.fill()
        g.globalAlpha =
          (f.wing ? 0.9 : dragon ? 0.32 : 0.45) *
          Math.min(1, (assembly - 0.45) * 3) *
          fade
        g.strokeStyle = accent[look]
        g.lineWidth = f.wing ? 1.2 : 0.8
        g.stroke()
      })
  joints.map(project).forEach((p, i) => {
    const spread = (1 - Math.min(1, assembly * 1.65)) ** 2
    p[0] += scale * spread * (random(i) - 0.5) * 680
    p[1] += scale * spread * (random(i + 200) - 0.5) * 320
    g.globalAlpha = (0.76 + 0.24 * Math.sin(time * 3 + i)) * fade
    if (
      i &&
      assembly > 0.26 &&
      assembly < 0.7 &&
      Math.hypot(...joints[i].map((v, k) => v - joints[i - 1][k])) < 100
    ) {
      const prev = project(joints[i - 1])
      g.strokeStyle = accent[look]
      g.beginPath()
      g.moveTo(p[0], p[1])
      g.lineTo(prev[0], prev[1])
      g.stroke()
    }
    g.fillStyle = '#EEF1F7'
    g.beginPath()
    g.arc(p[0], p[1], Math.max(1, (i % 5 ? 1.7 : 3) * scale * 0.8), 0, 7)
    g.fill()
  })
  for (let i = 0; i < (scale < 0.8 ? 22 : 46); i++) {
    const life = (time * 0.9 + i / 46) % 1
    const p = project(
      dragon
        ? [-222 - life * 55, 29 + Math.sin(i * 4) * 17 - life * 66, 0]
        : [
            -80 - life * 230,
            (flight ? 0 : -82) + Math.sin(i * 9.1) * 26 + life * 40,
            Math.sin(i * 4.7) * 45,
          ],
    )
    g.globalAlpha = (1 - life) * fade * assembly
    g.fillStyle = i % 3 ? accent[look] : '#EEF1F7'
    g.fillRect(p[0], p[1], 2 + (i % 2), 2)
  }
  g.globalAlpha = 1
  // The leading hoof is the source of the skid, even as the model rotates.
  return forefeet.map(project).sort((a, b) => b[0] - a[0])[0]
}
