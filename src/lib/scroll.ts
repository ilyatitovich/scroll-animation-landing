import LocomotiveScroll from 'locomotive-scroll'
import { $menuIsOpen, $scroll } from './stores'
import { replaceHistoryState } from './utils'

export let scroll: LocomotiveScroll | null = null

export function initScroll(): void {
  scroll = new LocomotiveScroll({
    lenisOptions: { syncTouch: true, syncTouchLerp: 0.05 },
    scrollCallback({ scroll, limit, velocity, direction, progress }) {
      $scroll.set({ scroll, limit, velocity, direction, progress })
    }
  })
}

export function scrollToSection(section: string): void {
  if ($menuIsOpen.get()) {
    $menuIsOpen.set(false)
  }

  scroll?.scrollTo(`#${section}`)

  requestAnimationFrame(() => {
    replaceHistoryState(`#${section}`)
  })
}
