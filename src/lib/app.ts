import { initScroll, scrollToSection } from '@/lib/scroll'
import { $fontsIsLoaded, $screen } from '@/lib/stores'
import { addDelegatedListener, updateViewportUnits } from '@/lib/utils'
import { isHome } from '@/lib/utils/url'
import { initBlocksAnimation, initTextAnimation } from '@/lib/animation'
import { IntersectionObserverManager, isIntersectionReady } from './observer'
import { showConsoleMessage } from './console'

document.addEventListener('DOMContentLoaded', () => {
  requestAnimationFrame(() => {
    document.documentElement.classList.add('is-ready')
    $screen.subscribe(updateViewportUnits)
  })

  IntersectionObserverManager.init({
    callback: () => {
      isIntersectionReady.set(true)
    }
  })

  initScroll()

  document.fonts.ready.then(() => {
    $fontsIsLoaded.set(true)
    initBlocksAnimation()
    initTextAnimation()
  })

  addDelegatedListener(document, 'click', 'a[href]', event => {
    const target = event.target
    if (!(target instanceof Element)) return

    const link = target.closest('a[href]')
    if (!link) return

    const href = link.getAttribute('href')
    if (!href || !href.includes('#')) return

    const [path, hash] = href.split('#')
    if (!hash) return

    const currentPath = window.location.pathname

    const isSamePage =
      href.startsWith('#') ||
      path === currentPath ||
      (isHome(path) && isHome(currentPath))

    if (isSamePage) {
      event.preventDefault()
      scrollToSection(hash)
    }
  })

  showConsoleMessage()
})
