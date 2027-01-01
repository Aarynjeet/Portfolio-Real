import { accent, type Look } from '../look'
import { useEffect, useRef } from 'react'
import { creature, stars } from '../sky'

const unit = (v: number) => Math.min(1, Math.max(0, v))
const ease = (v: number) => unit(v) ** 2 * (3 - 2 * unit(v))

function surface(canvas: HTMLCanvasElement) {
  const g = canvas.getContext('2d')
  if (!g) return
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    d = Math.min(1.6, devicePixelRatio)
  if (
    canvas.width !== Math.round(w * d) ||
    canvas.height !== Math.round(h * d)
  ) {
    canvas.width = Math.round(w * d)
    canvas.height = Math.round(h * d)
  }
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, w, h)
  return { g, w, h }
}

// Sample the same font and baseline as the final HTML heading once per crossing.
function letters(title: HTMLElement) {
  const css = getComputedStyle(title)
  const mask = document.createElement('canvas')
  mask.width = title.offsetWidth
  mask.height = title.offsetHeight
  const ctx = mask.getContext('2d', { willReadFrequently: true })!
  ctx.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
  ctx.letterSpacing = css.letterSpacing
  // Use the font's actual ascent/descent and the heading's computed line box.
  const metrics = ctx.measureText(title.textContent!)
  const baseline =
    (parseFloat(css.lineHeight) +
      metrics.fontBoundingBoxAscent -
      metrics.fontBoundingBoxDescent) /
    2
  ctx.fillText(title.textContent!, 0, baseline)
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data
  const points: number[][] = []
  const step = innerWidth < 700 ? 2 : 3
  for (let y = 0; y < mask.height; y += step)
    for (let x = 0; x < mask.width; x += step) {
      if (pixels[(y * mask.width + x) * 4 + 3] > 100) points.push([x, y])
    }
  return points
}

export function Sky({
  active,
  returning = false,
  look = 'pegasus',
}: {
  active: boolean
  returning?: boolean
  look?: Look
}) {
  const dragon = look !== 'pegasus'
  const hero = useRef<HTMLCanvasElement>(null)
  const path = useRef<HTMLCanvasElement>(null)
  const yaw = useRef(0)
  useEffect(() => {
    const canvas = hero.current!,
      lane = path.current
    if (!canvas.getContext('2d')) return
    const title = document.querySelector<HTMLElement>('#projects h2')!
    let frame = 0,
      start = 0,
      armed = false,
      visible = false,
      elapsed = 0,
      last = 0
    let points: number[][] = []
    const heroSection = canvas.closest('section')!
    const stack = heroSection.querySelector('.stack')
    const projects = title.closest('section')!
    const firstArt = () =>
      projects.querySelector('article .launch')?.getBoundingClientRect()
    const header = document.querySelector('header')!
    function finish() {
      if (!start) return
      heroSection.style.removeProperty('--hero-opacity')
      projects.removeAttribute('data-running')
      start = 0
      title.style.removeProperty('opacity')
      if (lane) lane.hidden = true
    }
    function crossing(t: number) {
      if (!lane) return
      const view = surface(lane)
      if (!view) return finish()
      const { g, w } = view
      g.save()
      heroSection.style.setProperty(
        '--hero-opacity',
        String(1 - ease(t / 0.2) + ease((t - 2.62) / 0.3)),
      )
      const end = title.getBoundingClientRect()
      const base = lane.getBoundingClientRect()
      const travel = ease((t - 0.36) / 1.5)
      const skid = ease((t - 1.42) / 0.42)
      // The space between the stack and filter controls belongs to the
      // crossing. Re-measure on every frame so momentum scrolling stays native.
      // If a flick carries the title behind the header, borrow the
      // first illustration's slot instead of drawing over the filters.
      const art = end.top < header.offsetHeight - 8 ? firstArt() : undefined
      projects.toggleAttribute('data-running', Boolean(art))
      const ceiling = Math.max(
        header.offsetHeight,
        art?.top ?? stack!.getBoundingClientRect().bottom + 4,
      )
      const floor = Math.min(innerHeight - 5, art?.bottom ?? end.bottom + 22)
      const left = art?.left ?? 0
      const right = art?.right ?? w
      const room = floor - ceiling
      const size =
        (dragon ? 0.61 : 1) *
        Math.min((right - left) / 560, Math.max(0.12, room / 375))
      const stop = (art?.left ?? end.left) + size * (dragon ? 192 : 155)
      const x =
        stop + (right - size * (dragon ? 255 : 201) - stop) * (1 - travel)
      const y =
        floor -
        size *
          (dragon ? 260 - 29 * Math.sin(travel * Math.PI) : 157 - 20 * skid)
      g.beginPath()
      g.rect(left, ceiling, right - left, Math.max(0, room))
      g.clip()
      stars(g, w, floor, t * 0.6)
      g.save()
      g.translate(x, y)
      g.scale(-1, 1)
      const a = dragon ? 0.34 * Math.cos(Math.PI * travel) : 0.16 * skid
      g.rotate(a)
      const [hoofX, hoofY] = creature(
        g,
        dragon ? t : 0.26 + Math.max(0, Math.min(1.37, t - 0.43)) * 1.85,
        size,
        dragon ? -0.66 : -0.23,
        ease(t / 0.6),
        skid,
        1 - ease((t - 1.77) / 0.38),
        false,
        look,
      )
      g.restore()
      if (!dragon && t < 1.5) return g.restore()

      const sourceX = x - hoofX * Math.cos(a) + hoofY * Math.sin(a)
      const sourceY = y + hoofY * Math.cos(a) + hoofX * Math.sin(a)
      // Thin, tapering skid marks under the forefeet, in the empty crossing.
      if (dragon) {
        g.globalAlpha = ease(t / 0.7) * (1 - ease((t - 1.75) / 0.42))
        g.strokeStyle = accent[look]
        g.lineWidth = 1.6
        g.beginPath()
        g.moveTo(sourceX, sourceY)
        for (let i = 1; i <= 24; i++) {
          const u = i / 24
          g.lineTo(
            sourceX + u * (right - sourceX),
            sourceY - size * (Math.sin(u * 3) * 55 + Math.sin(i * 15) * 12),
          )
        }
        g.stroke()
      } else
        for (let i = 0; i < 12; i++) {
          g.globalAlpha = skid * (1 - ease((t - 1.8) / 0.35))
          g.strokeStyle = i % 4 ? accent[look] : '#EEF1F7'
          g.beginPath()
          g.moveTo(sourceX, sourceY)
          g.lineTo(sourceX + size * (36 + i * 17), sourceY - size * (i % 4) * 6)
          g.stroke()
        }
      g.globalAlpha = 1
      if (t < 1.58) return g.restore()
      const p = unit((t - 1.58) / 0.6)
      if (dragon && p < 1) {
        // Send one fork of the tail trail through the sampled letter strokes.
        const tip = ease(p)
        g.globalAlpha = Math.sin(Math.PI * p)
        g.strokeStyle = accent[look]
        g.beginPath()
        g.moveTo(sourceX, sourceY)
        for (let j = 1; j <= 22; j++) {
          const u = j / 22
          g.lineTo(
            sourceX + (end.left - base.left + end.width * tip - sourceX) * u,
            sourceY +
              (end.top - base.top + end.height * 0.5 - sourceY) * u +
              Math.sin(j * 12.1) * size * 14,
          )
        }
        g.stroke()
      }
      points.forEach(([tx, ty], i) => {
        const u = ease((p - (0.32 * tx) / end.width - (i % 13) * 0.009) / 0.57)
        const arc = Math.sin(u * Math.PI)
        const dx = sourceX + (end.left - base.left + tx - sourceX) * u
        const dy = sourceY + (end.top - base.top + ty - sourceY) * u
        g.globalAlpha = unit(p * 8) * (1 - ease((t - 2.68) / 0.22))
        g.fillStyle = i % 5 || t > 2.65 ? '#EEF1F7' : accent[look]
        g.fillRect(
          dx +
            (dragon ? arc * size * 16 * Math.sin(37 * u) : 0) +
            arc * (48 + Math.sin(i * 12) * 112) * size,
          dy - arc * (0.56 + Math.cos(i * 7) * 0.48) * size * 125,
          w < 700 ? 1.45 : 2.25,
          w < 700 ? 1.45 : 2.25,
        )
      })
      g.restore()
      title.style.opacity = String(ease((t - 2.66) / 0.22))
    }
    function draw(now: number) {
      frame = 0
      if (document.hidden) return
      if (visible) elapsed += last ? Math.min(55, now - last) / 1000 : 0
      last = now
      if (visible && !start) {
        const view = surface(canvas)
        if (view) {
          const { g, w, h } = view
          const time = active ? elapsed : 0.28
          if (returning) stars(g, w, h, time)
          const fly = returning && active ? ease(elapsed / 1.55) : 1
          g.translate(
            w * (0.51 - (1 - fly) * 0.25),
            h * (0.54 + Math.sin(fly * Math.PI) * 0.12),
          )
          creature(
            g,
            dragon ? time : returning && active ? Math.min(1.55, time) : time,
            (dragon ? Math.min(w / 600, h / 515) : Math.min(w / 430, h / 455)) *
              (returning ? 0.36 + 0.64 * fly : 1),
            (dragon ? -0.53 : -0.45) +
              yaw.current +
              (active && !returning ? Math.sin(time * 0.35) * 0.3 : 0),
            returning
              ? active
                ? 0.62 +
                  0.38 * ease(elapsed / 0.45) -
                  0.32 * ease((elapsed - 1.55) / 0.5)
                : 0.68
              : 1,
            0,
            1,
            returning,
            look,
          )
        }
      }
      if (start) {
        const t = (now - start) / 1000
        if (t >= 2.94) finish()
        else crossing(t)
      }
      if (
        active &&
        (start || (visible && (dragon || !returning || elapsed < 2.1)))
      )
        frame = requestAnimationFrame(draw)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(draw)
    }
    let jumping = false
    function jump() {
      jumping = true
      armed = false
      finish()
      requestAnimationFrame(() => {
        jumping = false
        if (scrollY === 0) armed = true
      })
    }
    function anchor(e: MouseEvent) {
      if ((e.target as Element).closest('a[href^="#"]')) jump()
    }
    function position() {
      const box = canvas.getBoundingClientRect()
      visible = box.bottom > 0 && box.top < innerHeight
      if (returning && box.top >= innerHeight) elapsed = 0
      if (lane) {
        const top = title.getBoundingClientRect().top
        if (scrollY === 0 || top > innerHeight) {
          armed = true
          finish()
        }
        if (
          (top + title.offsetHeight < header.offsetHeight &&
            (firstArt()?.bottom ?? 0) < header.offsetHeight + 55) ||
          jumping
        ) {
          armed = false
          finish()
        }
        if (
          active &&
          armed &&
          top <= innerHeight - title.offsetHeight &&
          scrollY > 0
        ) {
          armed = false
          points = letters(title)
          lane.hidden = false
          start = performance.now()
          title.style.opacity = '0'
        }
      }
      schedule()
    }
    function reset() {
      if (start) points = letters(title)
      position()
    }
    let drag: number | undefined
    canvas.onpointerdown = (e) => {
      if (active) {
        drag = e.clientX
        canvas.setPointerCapture(e.pointerId)
      }
    }
    canvas.onpointermove = (e) => {
      if (drag !== undefined) {
        yaw.current += (e.clientX - drag) * 0.01
        drag = e.clientX
        schedule()
      }
    }
    canvas.onpointerup = canvas.onpointercancel = () => {
      drag = undefined
    }
    if (lane) {
      document.addEventListener('click', anchor, true)
      window.addEventListener('hashchange', jump)
    }
    position()
    window.addEventListener('scroll', position, { passive: true })
    window.addEventListener('resize', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      document.removeEventListener('click', anchor, true)
      window.removeEventListener('hashchange', jump)
      cancelAnimationFrame(frame)
      if (lane) finish()
      window.removeEventListener('scroll', position)
      window.removeEventListener('resize', reset)
      document.removeEventListener('visibilitychange', reset)
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onpointerup =
        canvas.onpointercancel =
          null
    }
  }, [active, returning, look, dragon])
  return (
    <>
      <figure className="horse">
        <canvas
          ref={hero}
          role="img"
          aria-label={
            dragon
              ? 'Storm dragon made of stars'
              : 'Pegasus, a winged horse made of stars'
          }
        />
        {!returning && active && (
          <figcaption>
            Drag to turn the {dragon ? 'Dragon' : 'Pegasus'}
          </figcaption>
        )}
      </figure>
      {!returning && (
        <canvas className="crossing" aria-hidden="true" hidden ref={path} />
      )}
    </>
  )
}
