// Animate an entrance only as it comes into view. Anchor targets stay readable.
export function observeScenes() {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target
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
  const scan = () =>
    document
      .querySelectorAll('.carve,.features article,.arrival')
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
    changes.disconnect()
    io.disconnect()
    document.removeEventListener('visibilitychange', visibility)
    document
      .querySelectorAll('[data-arrive]')
      .forEach((el) => el.removeAttribute('data-arrive'))
  }
}
