// Animate an entrance only as it comes into view. Anchor targets stay readable.
export function observeScenes() {
  const disposeFlight = starFlight()
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el =
          entry.target.closest('.features article,.arrival') ?? entry.target
        if (!entry.isIntersecting) el.removeAttribute('data-arrive')
        else if (
          entry.boundingClientRect.top > innerHeight * 0.26 &&
          !el.closest(':target')
        )
          el.setAttribute('data-arrive', '')
      }
    },
    { rootMargin: '0px 0px -6% 0px' },
  )
  const skip = () => {
    document
      .querySelectorAll(':target[data-arrive],:target [data-arrive]')
      .forEach((el) => el.removeAttribute('data-arrive'))
  }
  window.addEventListener('hashchange', skip)
  const scan = () =>
    document
      .querySelectorAll(
        '.carve,.project-launch,.features .launch,.arrival .phases,.arrival .nova,.arrival .galaxies,.arrival .contact-inner',
      )
      .forEach((el) => io.observe(el))
  scan()
  const changes = new MutationObserver(scan)
  changes.observe(document.querySelector('#projects')!, {
    childList: true,
    subtree: true,
  })
  const visibility = () =>
    document.documentElement.toggleAttribute('data-sleep', document.hidden)
  visibility()
  document.addEventListener('visibilitychange', visibility)
  return () => {
    disposeFlight()
    changes.disconnect()
    io.disconnect()
    window.removeEventListener('hashchange', skip)
    document.removeEventListener('visibilitychange', visibility)
    document
      .querySelectorAll('[data-arrive]')
      .forEach((el) => el.removeAttribute('data-arrive'))
  }
}
// Measure actual star centres so the paths follow the responsive Skills map.
function starFlight() {
  const section = document.getElementById('skills')!
  const hole = section.querySelector<HTMLElement>('.horizon')!
  const layer = document.createElement('div')
  layer.className = 'transfer'
  layer.setAttribute('aria-hidden', 'true')
  section.append(layer)
  let played = false
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) {
        played = false
        return
      }
      if (
        played ||
        entry.intersectionRatio < 0.65 ||
        section.matches(':target')
      )
        return
      played = true
      layer.replaceChildren()
      const base = section.getBoundingClientRect(),
        box = hole.getBoundingClientRect()
      const x = box.left + box.width / 2 - base.left,
        y = box.top + box.height / 2 - base.top
      const compact = innerWidth <= 950
      const targets = section.querySelectorAll(compact ? 'dl button' : '.star')
      Array.from(targets)
        .slice(0, compact ? 12 : targets.length)
        .forEach((el, i) => {
          const to = el.getBoundingClientRect()
          const endX = to.left - base.left + (compact ? 3 : to.width / 2)
          const endY = to.top - base.top + to.height / 2
          const spark = document.createElement('i')
          layer.append(spark)
          const frames = Array.from({ length: 45 }, (_, k) => {
            const u = k / 44,
              a = i * 2.4 + u * 8
            const r = box.width * (0.44 - 0.26 * Math.min(1, u * 2))
            const p = Math.min(1, Math.max(0, (u - 0.39) / 0.61))
            const f = p * p * (3 - 2 * p)
            const px = (x + r * Math.cos(a)) * (1 - f) + endX * f
            const py = (y + r * 0.47 * Math.sin(a)) * (1 - f) + endY * f
            return {
              transform: 'translate(' + (px - 3) + 'px,' + (py - 3) + 'px)',
              opacity: Math.min(1, u * 9),
            }
          })
          const flight = spark.animate(frames, {
            duration: 1900 + i * 18,
            delay: (i % 8) * 50,
            fill: 'both',
          })
          flight.onfinish = () => {
            spark.remove()
            if (!compact && section.closest('[data-moving]'))
              el.animate(
                [{ scale: '1.5', backgroundColor: '#5C93FF' }, { scale: '1' }],
                { duration: 300 },
              )
          }
        })
    },
    { threshold: 0.65 },
  )
  observer.observe(hole)
  return () => {
    observer.disconnect()
    layer.getAnimations({ subtree: true }).forEach((a) => a.cancel())
    section
      .querySelectorAll('.star')
      .forEach((el) => el.getAnimations().forEach((a) => a.cancel()))
    layer.remove()
  }
}
