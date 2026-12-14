import { useRouterState } from '@tanstack/react-router'
import { useEffect } from 'react'

/**
 * Brings in each `reveal` element of the page as it scrolls into view. `PageOutlet` calls it, so every layout
 * does.
 *
 * It hides each one that starts below the screen, and shows it once its top is a tenth of the screen above the
 * bottom edge. Elements that come into view together show one after another. Once the page is scrolled to its
 * end, it shows every element still hidden, since one near the end may never get that far up.
 * The server, a page without script, a printed page and a visitor who asks for less motion see every element:
 * the stylesheet hides one only on a screen while motion is allowed, and this hides none already on screen.
 */
export function useReveal() {
  const page = useRouterState({ select: (s) => s.resolvedLocation?.pathname })

  useEffect(() => {
    const show = (targets: Element[]) =>
      targets.forEach((target, index) => {
        if (!(target instanceof HTMLElement)) return
        target.style.animationDelay = `${Math.min(index, 5) * 100}ms`
        target.dataset.reveal = 'shown'
        observer.unobserve(target)
      })
    const observer = new IntersectionObserver(
      (entries) => show(entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)),
      { rootMargin: '0px 0px -10% 0px' },
    )
    const showRestAtEnd = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 1) return
      show([...document.querySelectorAll('[data-reveal="hidden"]')])
    }
    for (const element of document.querySelectorAll('.reveal')) {
      if (!(element instanceof HTMLElement)) continue
      if (element.getBoundingClientRect().top < window.innerHeight) continue
      element.dataset.reveal = 'hidden'
      observer.observe(element)
    }
    window.addEventListener('scroll', showRestAtEnd, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', showRestAtEnd)
    }
  }, [page])
}
