import { useEffect, useRef } from 'react'
export function Sky({ active }: { active: boolean }) {
  const sky = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (
      typeof ResizeObserver === 'undefined' ||
      !active ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const node = sky.current!
    const fallback = () => {
      if (!disposed)
        location.replace(
          '/classic' +
            (location.hash ||
              (document
                .querySelector('.rail [aria-current]')
                ?.getAttribute('href') ??
                '')),
        )
    }
    node.addEventListener('webglcontextlost', fallback, true)
    let frame = 0,
      disposed = false,
      last = 0,
      p = 0,
      speed = 0
    let draw: ReturnType<typeof import('../sky').createStars> | undefined
    const clamp = (n: number) => Math.min(1, Math.max(0, n))
    const ease = (n: number) => n * n * (3 - 2 * n)
    let about = 0,
      work = 0,
      skills = 0,
      education = 0,
      awards = 0,
      end = 0
    function measure() {
      about = document.getElementById('about')!.offsetTop
      work = document.getElementById('projects')!.offsetTop
      skills = document.getElementById('skills')!.offsetTop
      education = document.getElementById('education')!.offsetTop
      awards = document.getElementById('achievements')!.offsetTop
      end = document.getElementById('contact')!.offsetTop
      draw?.resize()
      position()
    }
    function position() {
      const y = scrollY
      const a = ease(clamp(y / Math.max(1, about)))
      const b = ease(
        clamp((y - about * 0.65) / Math.max(1, work - about * 0.65)),
      )
      const c = ease(clamp((y - work) / innerHeight))
      const approach = (offset: number) =>
        ease(clamp((y + innerHeight * 0.91 - offset) / (innerHeight * 0.76)))
      const d = approach(skills),
        e = approach(education),
        f = approach(awards),
        g = approach(end)
      p = a + b + c + d + e * 0.36 + f + g * 0.45 + y * 0.00012
      node.style.setProperty('--d', String(d))
      node.style.setProperty('--e', String(e))
      node.style.setProperty('--f', String(f))
      node.style.setProperty('--g', String(g))
      node.style.setProperty('--a', String(a))
      node.style.setProperty('--b', String(b))
      node.style.setProperty('--c', String(c))
    }
    function loop(time: number) {
      speed = Math.abs(p - last) > 0.2 ? 0 : speed * 0.82 + (p - last) * 0.18
      last = p
      draw?.render(p, speed, time)
      frame = requestAnimationFrame(loop)
    }
    function visibility() {
      cancelAnimationFrame(frame)
      if (!document.hidden && draw) frame = requestAnimationFrame(loop)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    document
      .querySelectorAll('main section')
      .forEach((section) => observer.observe(section))
    window.addEventListener('pageshow', measure)
    measure()
    addEventListener('scroll', position, { passive: true })
    addEventListener('resize', measure)
    document.addEventListener('visibilitychange', visibility)
    import('../sky')
      .then(({ createStars }) => {
        if (disposed) return
        draw = createStars(node)
        visibility()
      })
      .catch(fallback)
    return () => {
      disposed = true
      node.removeEventListener('webglcontextlost', fallback, true)
      observer.disconnect()
      window.removeEventListener('pageshow', measure)
      cancelAnimationFrame(frame)
      draw?.dispose()
      removeEventListener('scroll', position)
      removeEventListener('resize', measure)
      document.removeEventListener('visibilitychange', visibility)
      node.removeAttribute('style')
    }
  }, [active])
  return (
    <div aria-hidden="true" className="sky" ref={sky}>
      <div className="spiral" />
      <div className="ring" />
      <div className="moon" />
      <div className="earth" />
      <div className="horizon" />
      <div className="trail" />
      <div className="meteor" />
      <svg
        className="relay"
        viewBox="0 0 440 240"
        fill="none"
        stroke="#93adcf"
        strokeWidth="1.5"
      >
        <defs>
          <pattern
            id="cells"
            width="15"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <rect width="15" height="12" fill="#1d3759" stroke="#4c7097" />
          </pattern>
        </defs>
        <g transform="rotate(-19 220 120)">
          <path d="M59 118h326v7H59z" fill="#526377" />
          {[26, 281].map((x) => (
            <g key={x}>
              <rect x={x} y="75" width="135" height="90" fill="url(#cells)" />
              <path d={'M' + x + ' 120h135'} />
            </g>
          ))}
          <path d="M205 75h30v90h-30zM174 110h94v22h-94z" fill="#436087" />
          <rect x="198" y="99" width="44" height="47" rx="8" fill="#142136" />
          <path d="M190 45q29 62 60 0z" fill="#516884" />
          <path d="M190 45l30-19 30 19M220 26v19m0 120v32" />
          <circle cx="220" cy="26" r="4" fill="#ffc477" />
          <path stroke="#ffc477" strokeWidth="4" d="M208 112h24" />
        </g>
      </svg>
    </div>
  )
}
