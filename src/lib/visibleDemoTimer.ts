/** Run a demo clock only while at least one of its panels is on screen. */
export function visibleDemoTimer(selector: string, tick: (panel: HTMLElement) => void) {
  const visible = new Set<HTMLElement>()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let interval: number | undefined

  function sync() {
    if (!visible.size || document.hidden || reducedMotion.matches) {
      window.clearInterval(interval)
      interval = undefined
    } else if (interval === undefined) {
      interval = window.setInterval(() => visible.forEach(tick), 1000)
    }
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!(entry.target instanceof HTMLElement)) continue
      if (entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    sync()
  })

  document.addEventListener('visibilitychange', sync)
  reducedMotion.addEventListener('change', sync)

  return () => {
    observer.disconnect()
    visible.clear()
    sync()
    document.querySelectorAll(selector).forEach((panel) => observer.observe(panel))
  }
}
