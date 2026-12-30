import { useEffect, useRef } from 'react'
import { pegasus, stars } from '../sky'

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
}: {
  active: boolean
  returning?: boolean
}) {
  const hero = useRef<HTMLCanvasElement>(null)
  const path = useRef<HTMLCanvasElement>(null)
  const yaw = useRef(0)
  useEffect(() => {
    const canvas = hero.current!,
      lane = path.current
    if (!canvas.getContext('2d')) return
    const title = document.querySelector<HTMLElement>('#about h2')!
    let frame = 0,
      start = 0,
      armed = false,
      visible = false,
      elapsed = 0,
      last = 0
    let points: number[][] = []
    const heroSection = canvas.closest('section')!
    const about = title.closest('section')!
    const copy = heroSection.firstElementChild!
    function finish() {
      if (!start) return
      heroSection.style.removeProperty('--hero-opacity')
      about.removeAttribute('data-running')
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
      const intro = copy.getBoundingClientRect()
      const body = title.parentElement!.getBoundingClientRect()
      const mobile = w <= 760
      const room = end.top - base.top
      const skid = ease((t - 1.42) / 0.42)
      const travel = ease((t - 0.36) / 1.5)
      // Descend below the hero buttons before crossing the left column.
      // When a flick consumes that space, run alongside the About copy.
      const side = 1 - ease((room - 160) / 180)
      const deep = mobile && room < 74
      about.toggleAttribute('data-running', deep || (!mobile && side > 0))
      const floor = about.getBoundingClientRect().bottom
      const strip = deep
        ? about.querySelector('.interests')!.getBoundingClientRect().top
        : 0
      const ceiling = Math.max(74, strip)
      const bottom = deep ? Math.min(innerHeight, floor) : end.bottom + 24
      const clear = Math.max(80, intro.bottom + 8)
      const full = Math.min(
        w / 610,
        (innerHeight * 0.64) / 430,
        Math.max(0, room - 80) / 390,
      )
      const lower = Math.min(full, Math.max(0.24, (room - clear) / 375))
      const shrink = ease((travel - 0.08) / 0.32)
      const normal = full + (lower - full) * shrink
      const right = mobile ? 14 : body.right + 16
      const sideSize = Math.min(
        (w - right) / 580,
        mobile
          ? Math.max(0.18, (bottom - ceiling) / 365)
          : Math.max(0.2, Math.min(innerHeight, floor) - 95) / 425,
      )
      const size = normal * (1 - side) + sideSize * side
      const stop =
        (end.left + size * 147) * (1 - side) + (right + size * 166) * side
      const x = stop + (w - size * 201 - stop) * (1 - travel)
      const beside = mobile
        ? ceiling + (bottom - ceiling) * 0.59
        : Math.min(floor - size * 134, Math.max(112 + size * 212, room + 45))
      const y = (room - size * (155 - 39 * skid)) * (1 - side) + beside * side
      // Keep the sky outside both text blocks, even during a resize.
      g.beginPath()
      g.rect(0, 0, w, floor)
      g.clip()
      g.beginPath()
      g.rect(0, 0, w, innerHeight)
      g.rect(0, 0, intro.right + 8, Math.max(0, intro.bottom + 4))
      g.rect(
        0,
        end.bottom + 25,
        body.right + 6,
        Math.max(0, (deep ? strip : innerHeight) - end.bottom - 25),
      )
      g.clip('evenodd')
      stars(g, w, Math.max(0, room - 10), t * 0.6)
      g.save()
      g.translate(x, y)
      g.scale(-1, 1)
      g.rotate(0.16 * skid)
      const [hoofX, hoofY] = pegasus(
        g,
        0.26 + Math.max(0, Math.min(1.37, t - 0.43)) * 1.85,
        size,
        -0.23,
        ease(t / 0.6),
        skid,
        1 - ease((t - 1.77) / 0.38),
      )
      g.restore()
      if (t < 1.5) return g.restore()
      const a = skid * 0.16
      const sourceX = x - hoofX * Math.cos(a) + hoofY * Math.sin(a)
      const sourceY = y + hoofY * Math.cos(a) + hoofX * Math.sin(a)
      // Thin, tapering skid marks under the forefeet, in the empty crossing.
      for (let i = 0; i < 12; i++) {
        g.globalAlpha = skid * (1 - ease((t - 1.8) / 0.35))
        g.strokeStyle = i % 4 ? '#5C93FF' : '#EEF1F7'
        g.beginPath()
        g.moveTo(sourceX, sourceY)
        g.lineTo(sourceX + size * (36 + i * 17), sourceY - size * (i % 4) * 6)
        g.stroke()
      }
      g.globalAlpha = 1
      if (t < 1.58) return g.restore()
      const p = unit((t - 1.58) / 0.6)
      points.forEach(([tx, ty], i) => {
        const u = ease((p - (0.32 * tx) / end.width - (i % 13) * 0.009) / 0.57)
        const arc = Math.sin(u * Math.PI)
        const dx = sourceX + (end.left - base.left + tx - sourceX) * u
        const dy = sourceY + (end.top - base.top + ty - sourceY) * u
        g.globalAlpha = unit(p * 8) * (1 - ease((t - 2.68) / 0.22))
        g.fillStyle = i % 5 || t > 2.65 ? '#EEF1F7' : '#5C93FF'
        g.fillRect(
          dx + arc * (48 + Math.sin(i * 12) * 112) * size,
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
          stars(g, w, h, time)
          const fly = returning && active ? ease(elapsed / 1.55) : 1
          g.translate(
            w * (0.51 - (1 - fly) * 0.25),
            h * (0.54 + Math.sin(fly * Math.PI) * 0.12),
          )
          pegasus(
            g,
            returning && active ? Math.min(1.55, time) : time,
            Math.min(w / 430, h / 455) * (returning ? 0.36 + 0.64 * fly : 1),
            -0.45 +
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
          )
        }
      }
      if (start) {
        const t = (now - start) / 1000
        if (t >= 2.94) finish()
        else crossing(t)
      }
      if (active && (start || (visible && (!returning || elapsed < 2.1))))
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
        if (about.getBoundingClientRect().bottom < 100 || jumping) {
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
  }, [active, returning])
  return (
    <>
      <figure className="horse">
        <canvas
          ref={hero}
          role="img"
          aria-label="Pegasus, a winged horse made of stars"
        />
        {!returning && active && (
          <figcaption>Drag to turn the Pegasus</figcaption>
        )}
      </figure>
      {!returning && (
        <canvas className="crossing" aria-hidden="true" hidden ref={path} />
      )}
    </>
  )
}
