import {accent,type Look} from '../look'
import { useEffect, useRef } from 'react'

// Deterministic strips keep the sky continuous without allocating a page-sized bitmap.
const layers = [
  { speed: 0.035, radius: 0.58, density: 0.00029 },
  { speed: 0.075, radius: 0.84, density: 0.00013 },
  { speed: 0.13, radius: 1.15, density: 0.000043 },
]
const strip = 400

function randomStream(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

function meteor(width: number, height: number) {
  const narrow = width < 840
  const dx = narrow ? 48 : 92
  const dy = dx * 0.42
  const top = document.querySelector('header')!.offsetHeight + 12
  const occupied = Array.from(
    document.querySelectorAll('main :is(h1,h2,h3,h4,p,ul,ol,dl,details,a,button,figure,svg,img,.crossing,.filters)'),
    (el) => el.getBoundingClientRect(),
  ).filter((box) => box.width && box.bottom > top && box.top < height)
  for (let i = 0; i < 50; i++) {
    const x = 12 + Math.random() * (width - dx - 24)
    const y = top + Math.random() * (height - top - dy - 12)
    if (occupied.every((b) => x > b.right + 10 || x + dx < b.left - 10 ||
        y > b.bottom + 10 || y + dy < b.top - 10))
      return { x, y, dx, dy }
  }
  // Even a dense list has a clear outside gutter.
  return { x: width * 0.012, y: height * 0.38, dx: Math.min(24, width * 0.025), dy: 62 }
}

export function Starfield({ active,look }: { active: boolean;look:Look }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const offset = useRef(0)
  useEffect(() => {
    const canvas = ref.current!
    if (!canvas.clientWidth) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0, height = 0, frame = 0, timer = 0
    let next = 0
    let streak: (ReturnType<typeof meteor> & { start: number }) | undefined
    const moving = () => active && !reduced.matches && !document.hidden
    const delay = () => 8000 + Math.random() * 7000

    function draw(now: number) {
      frame = 0
      const g = ctx!
      g.clearRect(0, 0, width, height)
      const time = moving() ? now / 1000 : 0
      layers.forEach(({ speed, radius, density }, index) => {
        const shift = offset.current * speed
        const count = width * strip * density * (width < 700 ? 0.68 : 1)
        const first = Math.max(0, Math.floor((shift - 2) / strip))
        for (let row = first; row * strip < shift + height + 2; row++) {
          const rand = randomStream(Math.imul(row + 1, 2654435761) ^ ((index + 1) * 8191))
          for (let i = 0; i < count; i++) {
            const x = rand() * width
            const y = (row + rand()) * strip - shift
            const phase = rand()
            const alpha = 0.17 + rand() * 0.27
            if (y < -2 || y > height + 2) continue
            g.fillStyle = phase < 0.23 ? accent[look] : '#eef1f7'
            g.globalAlpha = phase > 0.965
              ? alpha + 0.14 * Math.sin(time * (0.65 + alpha) + x)
              : alpha
            g.beginPath()
            g.arc(x, y, radius, 0, Math.PI * 2)
            g.fill()
          }
        }
      })
      if (!moving()) return
      if (look==='pegasus' && now >= next) {
        streak = { ...meteor(width, height), start: now }
        next = now + delay()
      }
      if (streak) {
        const { start, x, y, dx, dy } = streak
        const t = Math.min(1, (now - start) / 710)
        g.strokeStyle = '#eef1f7'
        g.globalAlpha = Math.sin(t * Math.PI) * 0.48
        g.beginPath()
        g.moveTo(x + dx * t * 0.62, y + dy * t * 0.62)
        g.lineTo(x + dx * t, y + dy * t)
        g.stroke()
        if (t === 1) streak = undefined
      }
      if (streak) schedule()
      else timer = window.setTimeout(schedule, 100)
    }
    function schedule() {
      clearTimeout(timer)
      if (!frame) frame = requestAnimationFrame(draw)
    }
    function scroll() {
      if (!moving()) return
      offset.current = scrollY
      streak = undefined
      schedule()
    }
    function resize() {
      width = canvas.clientWidth
      height = canvas.clientHeight
      const scale = Math.min(devicePixelRatio, 1.6)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx!.setTransform(scale, 0, 0, scale, 0, 0)
      schedule()
    }
    function reset() {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      frame = 0
      streak = undefined
      next = performance.now() + delay()
      if (moving()) offset.current = scrollY
      if (!document.hidden) resize()
    }
    reset()
    addEventListener('resize', resize)
    addEventListener('scroll', scroll, { passive: true })
    document.addEventListener('visibilitychange', reset)
    reduced.addEventListener('change', reset)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
      removeEventListener('scroll', scroll)
      document.removeEventListener('visibilitychange', reset)
      reduced.removeEventListener('change', reset)
    }
  }, [active,look])
  return <canvas className="starfield" ref={ref} aria-hidden="true" />
}
