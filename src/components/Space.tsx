import { useEffect, useRef } from 'react'
import { asterisms } from '../data/asterisms'

const names: Record<string, string> = {
  volunteerflow:
    'Ringed planet with moons for volunteers, organizers and administrators',
  circumplex: 'Corona Borealis',
  agriculture: 'Phobos with an orbital greenhouse concept',
  mathemagic: 'Logarithmic spiral galaxy',
  portfolio: 'Pegasus constellation',
  coursework: 'Comet',
  galaxies: 'Two interacting galaxies',
  horizon: 'Black hole with a bent accretion disk',
}
const { sin, cos, PI } = Math
const white = '#EEF1F7',
  blue = '#5C93FF',
  mid = '#2A59C0',
  dark = '#123075',
  night = '#02050D'
const noise = (i: number) => sin(i * 433.13 + 8) * 0.5 + 0.5

function paint(
  g: CanvasRenderingContext2D,
  id: string,
  t: number,
  small: boolean,
  dx: number,
  dy: number,
) {
  const dot = (x: number, y: number, r: number, c = white) => {
    g.fillStyle = c
    g.beginPath()
    g.arc(x, y, r, 0, PI * 2)
    g.fill()
  }
  function line(path: string, c = blue, width = 1, fill = '') {
    const shape = new Path2D(path)
    if (fill) {
      g.fillStyle = fill
      g.fill(shape)
    }
    g.strokeStyle = c
    g.lineWidth = width
    g.stroke(shape)
  }
  function oval(
    x: number,
    y: number,
    a: number,
    b: number,
    c: string,
    width = 1,
  ) {
    g.beginPath()
    g.ellipse(x, y, a, b, 0, 0, PI * 2)
    g.strokeStyle = c
    g.lineWidth = width
    g.stroke()
  }
  function star(x: number, y: number, r: number) {
    dot(x, y, r)
    if (r > 3) {
      g.save()
      g.translate(x, y)
      line('M-10 0H10 M0 -10V10', white, 1.2)
      g.restore()
    }
  }
  // Two logarithmic arms, with a narrow lane of stars on each outer edge.
  function galaxy(
    x: number,
    y: number,
    r: number,
    tilt: number,
    phase: number,
  ) {
    g.save()
    g.translate(x, y)
    g.rotate(tilt)
    g.scale(r / 135, r / 210)
    for (let arm = 0; arm < 2; arm++) {
      let path = ''
      const n = small ? 330 : 820
      for (let i = 0; i < n; i++) {
        const u = i / n,
          angle = u * 9 + phase + arm * PI
        const radius = 7 * Math.exp(0.33 * u * 9)
        const a = angle + (noise(i + arm * 30) - 0.5) * 0.49
        const d = radius + (noise(i * 17) - 0.5) * 23
        dot(
          d * cos(a),
          d * sin(a),
          0.6 + noise(i * 3) * 1.9,
          i % 7 ? (i % 3 ? blue : mid) : white,
        )
        if (i % 5 === 0)
          path +=
            (i ? 'L' : 'M') + radius * cos(angle) + ' ' + radius * sin(angle)
      }
      line(path, blue, 1.2)
    }
    dot(0, 0, 12, blue)
    star(0, 0, 7)
    g.restore()
  }
  if (id !== 'circumplex' && id !== 'portfolio')
    for (let i = 0; i < (small ? 26 : 54); i++)
      dot(
        162 * sin(i * 39),
        112 * cos(i * 73),
        i % 8 ? 0.85 : 1.6,
        i % 4 ? dark : blue,
      )
  switch (id) {
    case 'volunteerflow': {
      g.rotate(-0.32)
      for (let i = 0; i < 3; i++) oval(0, 0, 122 + i * 21, 44 + i * 13, dark)
      oval(0, 0, 103, 29, mid, 13)
      dot(0, 0, 66, blue)
      g.save()
      g.beginPath()
      g.arc(0, 0, 65, 0, 7)
      g.clip()
      dot(17, -10, 71, dark)
      for (const [y, width, color] of [
        [-50, 6, mid],
        [-34, 13, mid],
        [-27, 2, blue],
        [-13, 4, mid],
        [10, 18, mid],
        [28, 4, blue],
        [40, 6, mid],
      ] as const)
        line('M-76 ' + y + ' q76 21 152 0', color, width)
      g.restore()
      for (const [a, b, c, w] of [
        [103, 29, night, 17],
        [103, 29, blue, 10],
        [114, 33, white, 2],
        [93, 25, mid, 3],
      ] as const)
        line('M-' + a + ' 0 A' + a + ' ' + b + ' 0 0 0 ' + a + ' 0', c, w)
      for (let i = 0; i < 3; i++) {
        const a = t * 0.28 + i * 2.1 + 0.25,
          x = (122 + i * 21) * cos(a),
          y = (44 + i * 13) * sin(a)
        dot(x, y, 10, night)
        dot(x, y, 8, white)
        dot(x + 2, y + 2, 6, i === 1 ? mid : blue)
      }
      break
    }
    case 'circumplex':
    case 'portfolio': {
      const crown = id === 'circumplex'
      const chart = crown ? asterisms.CrB : asterisms.Peg
      const scale = crown ? 36 : 7.2
      for (const branch of chart) {
        const points = branch.map(([ra, dec, m]) => [
          ((crown ? -123.84 : -15.3) - ra) *
            scale *
            cos(((crown ? 29 : 20) * PI) / 180),
          ((crown ? 28.7 : 19.7) - dec) * scale,
          m,
        ])
        line('M' + points.map(([x, y]) => x + ' ' + y).join(' L'), blue, 2)
        for (const [x, y, m] of points) {
          dot(x, y, 10, night)
          if (m < 2.6) oval(x, y, 13, 13, mid, 1.5)
          star(x, y, 8.5 - m * 1.14)
        }
      }
      break
    }
    case 'agriculture': {
      g.translate(-30, 6)
      const rock =
        'M-111 -16 L-89 -59 -42 -76 19 -85 68 -61 101 -28 107 11 84 44 31 75 -11 81 -68 65 -104 29Z'
      line(rock, blue, 2, dark)
      line(
        'M-110 -16L-89 -59 -42 -76 19 -85 68 -61 25 -53 -4 -25 -66 -10 -104 29Z',
        mid,
        1,
        mid,
      )
      line(
        'M-104 29L-50 40 -11 65 46 45 100 19 84 44 31 75 -11 81 -68 65Z',
        '#081638',
        1,
        '#081638',
      )
      for (let i = 0; i < 8; i++)
        line('M' + (-30 + i * 7) + ' -54 l67 49 18 36', i % 3 ? mid : blue, 0.9)
      for (const [x, y, r] of [
        [-56, -6, 37],
        [-15, 36, 10],
        [22, -56, 8],
        [63, 6, 13],
        [37, 29, 6],
        [-71, 40, 5],
        [-28, -54, 6],
      ]) {
        dot(x, y, r, blue)
        dot(x + 1, y - 2, r * 0.92, '#081638')
        dot(x + 3, y - 3, r * 0.69, dark)
      }
      line(
        'M-133 70 Q-149 45 -101 8 M-133 70 Q-108 108 104 -10 Q191 -64 122 -65 L72 -54',
        blue,
        1.6,
      )
      g.translate(143, -35 + 3 * sin(t))
      g.rotate(-0.4)
      line('M-45 0H45', white, 3)
      for (const x of [-42, 22]) {
        g.save()
        g.translate(x, 0)
        line('M0 -12H20V12H0Z', blue, 2, dark)
        line('M10 -12V12 M0 0H20')
        g.restore()
      }
      line('M-17 11V-2 A17 17 0 0 1 17 -2V11Z', white, 2, night)
      line('M0 11V-9 M0 6L-9 -4 M0 1L8 -8', blue, 3)
      g.rotate(0.4)
      g.fillStyle = white
      g.font = '600 16px system-ui'
      g.textAlign = 'center'
      g.fillText('CONCEPT', 0, 57)
      break
    }
    case 'mathemagic':
      galaxy(0, 0, 149, -0.37, t * 0.095)
      break
    case 'galaxies': {
      const drift = 9 * sin(0.22 * t)
      for (let i = 0; i < 165; i++) {
        const u = i / 164
        dot(
          245 * (u - 0.5),
          57 * sin(u * 5 - 1.1) + drift + (noise(i * i) - 0.5) * 19,
          i % 8 ? 1 : 2,
          i % 4 ? mid : white,
        )
      }
      galaxy(-65 + drift, -32, 100, 0.65, t * 0.12)
      galaxy(79 - drift, 46, 74, -0.45, -t * 0.16)
      break
    }
    case 'coursework': {
      g.translate(-84 + dx, 48 + dy)
      g.rotate(-0.46 - dy * 0.0025)
      line('M0 -18 Q72 -7 236 -34 Q167 4 0 14Z', dark, 1, dark)
      line('M0 -16 Q122 4 229 -33 M0 9Q56 34 188 21', blue, 2)
      line('M0 0 Q110 -6 232 -28', white, 2)
      for (let i = 0; i < (small ? 72 : 134); i++) {
        const u = (noise(i) + t * 0.3) % 1
        dot(
          203 * u,
          (noise(i * 4) - 0.5) * (18 + u * 49) - u * u * 10,
          2.6 - u * 2,
          i % 3 ? blue : white,
        )
      }
      dot(0, 0, 22, blue)
      dot(-3, -2, 17, white)
      dot(2, -5, 10, mid)
      break
    }
    case 'horizon': {
      g.rotate(-0.12)
      for (let i = 0; i < (small ? 64 : 135); i++) {
        const u = (noise(i) + t * 0.12) % 1,
          a = 7 * u + t * 0.47 + i * 2.4,
          r = 163 - u * 105
        dot(r * cos(a), r * 0.55 * sin(a), i % 6 ? 1 : 2, i % 4 ? blue : white)
      }
      dot(0, 0, 59, night)
      for (let i = 0; i < 13; i++) {
        const h = 57 + i * 2,
          y = i * 1.4
        line(
          'M-168 0 C-65 ' +
            -y +
            ' -88 ' +
            -h +
            ' 0 ' +
            -h +
            ' S65 ' +
            -y +
            ' 168 0',
          i === 0 || i === 6 ? white : i % 3 ? mid : blue,
          i % 3 ? 1.6 : 2,
        )
        line(
          'M-166 0 Q-76 3 -53 37 Q0 ' + (74 + i * 1.8) + ' 53 37 Q76 3 166 0',
          i % 4 ? dark : blue,
          1,
        )
      }
      oval(0, 0, 51, 51, white, 1.5)
      for (let i = 0; i < 11; i++)
        oval(
          0,
          0,
          163 - i * 4,
          8 + i * 1.55,
          i === 4 ? white : i % 2 ? mid : blue,
          1.4,
        )
      break
    }
  }
}

// Animate only while visible. Keep the last frame when motion is paused.
export function Space({ object }: { object: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    if (!('IntersectionObserver' in window)) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const main = canvas.closest('main')!
    let visible = false,
      frame = 0,
      time = 0,
      prev = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0
    const moving = () => main.hasAttribute('data-moving') && !document.hidden
    function draw(now: number) {
      frame = 0
      if (!visible) return
      const small = innerWidth <= 950
      if (prev && now - prev < (small ? 32 : 16)) {
        frame = requestAnimationFrame(draw)
        return
      }
      if (prev) time += Math.min(70, now - prev) / 1000
      prev = now
      x += (tx - x) * 0.13
      y += (ty - y) * 0.13
      const ratio = small ? 1 : 2
      if (canvas.width !== 360 * ratio) {
        canvas.width = 360 * ratio
        canvas.height = 260 * ratio
      }
      ctx!.setTransform(ratio, 0, 0, ratio, 180 * ratio, 130 * ratio)
      ctx!.clearRect(-180, -130, 360, 260)
      ctx!.save()
      paint(ctx!, object, time, small, x, y)
      ctx!.restore()
      if (moving() && object !== 'portfolio' && object !== 'circumplex')
        frame = requestAnimationFrame(draw)
    }
    const refresh = () => {
      cancelAnimationFrame(frame)
      prev = 0
      if (visible) draw(performance.now())
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      refresh()
    })
    observer.observe(canvas)
    const motion = new MutationObserver(refresh)
    motion.observe(main, { attributes: true, attributeFilter: ['data-moving'] })
    document.addEventListener('visibilitychange', refresh)
    if (object === 'coursework') {
      canvas.onpointermove = (e) => {
        if (!moving()) return
        const box = canvas.getBoundingClientRect()
        tx = ((e.clientX - box.left) / box.width - 0.5) * 72
        ty = ((e.clientY - box.top) / box.height - 0.5) * 72
      }
      canvas.onpointerleave = () => {
        tx = ty = 0
      }
    }
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      motion.disconnect()
      document.removeEventListener('visibilitychange', refresh)
      canvas.onpointermove = canvas.onpointerleave = null
    }
  }, [object])
  return (
    <canvas
      className={
        object === 'galaxies' || object === 'horizon' ? object : 'chart'
      }
      data-space={object}
      ref={ref}
      width="720"
      height="520"
      role="img"
      aria-label={names[object]}
    />
  )
}
