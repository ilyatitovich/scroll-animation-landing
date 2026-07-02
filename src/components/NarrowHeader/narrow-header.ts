import { atom } from 'nanostores'
import { createTimeline, Timeline, waapi, eases, cubicBezier } from 'animejs'
import { FocusTrapController } from '@/lib/utils'
import { mediaStores, isMedia, $menuIsOpen, $scroll } from '@/lib/stores'
import type { MenuHeader } from '../MenuHeader/menu-header'
import { Logo } from '../Logo/logo'
import { scroll } from '@/lib/scroll'

export class NarrowHeader extends HTMLElement {
  static DEFAULT_EASE = waapi.convertEase(cubicBezier(1, 0.005, 0.292, 1))
  static DEFAULT_DURATION = 650
  static ACTIVE_SCROLL_THRESHOLD = 100

  private button: HTMLButtonElement | null = null
  private menu: MenuHeader | null = null
  private logoWrapper: HTMLElement | null = null
  private logo: Logo | null = null
  private logoButton: HTMLButtonElement | null = null
  private nav: NodeListOf<Element> | null = null
  private isActive = atom(false)
  private openTimeline: Timeline | null = null
  private closeTimeline: Timeline | null = null
  private _events = new Set<() => void>()
  private focusTrap: FocusTrapController | null = null

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.menu = this.querySelector('[data-header-menu]')
    this.button = this.querySelector('[data-header-button] button')
    this.logoWrapper = this.querySelector('[data-header-logo-wrapper]')
    this.logo = this.querySelector('[data-header-logo]')
    this.logoButton = this.querySelector('[data-header-button-logo]')
    this.nav = this.querySelectorAll(
      '[data-header-nav] a, [data-header-nav] button'
    )
    this.focusTrap = new FocusTrapController(this, {
      escapeDeactivates: true,
      clickOutsideDeactivates: true,
      onActivate: () => this.open(),
      onPostActivate: () => {
        if (!this.button) return
        this.button.setAttribute('aria-expanded', 'true')
        this.button.setAttribute('aria-label', 'Close navigation')
      },
      onDeactivate: () => this.close(),
      onPostDeactivate: () => {
        if (!this.button) return
        this.button.setAttribute('aria-expanded', 'false')
        this.button.setAttribute('aria-label', 'Open navigation')
      }
    })
    const isMidSizeScreen = isMedia('md')
    this.updateMenuTabindex(isMidSizeScreen, $menuIsOpen.get())
    this.bindEvents()
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    this._events.add($menuIsOpen.listen(this.onMenuToggle))
    this._events.add($scroll.subscribe(this.onScroll))
    this._events.add(mediaStores.md.listen(this.onBreakpointChange))
    this._events.add(this.isActive.subscribe(this.onActiveStateChange))
    this.logoButton!.addEventListener('click', this.onLogoButtonClick)
  }

  private unbindEvents(): void {
    this._events.forEach(fn => fn())
    this._events.clear()
    this.logoButton!.removeEventListener('click', this.onLogoButtonClick)
  }

  private onMenuToggle = (isOpen: boolean): void => {
    const isMidSizeScreen = isMedia('md')
    this.focusTrap!.toggle(isOpen)
    this.updateMenuTabindex(isMidSizeScreen, isOpen)
  }

  private onScroll = ({ scroll }: { scroll: number }): void => {
    const isMidSizeScreen = isMedia('md')
    const isVisible =
      scroll > NarrowHeader.ACTIVE_SCROLL_THRESHOLD || isMidSizeScreen
    this.isActive.set(isVisible)
  }

  private onBreakpointChange = (): void => {
    const isMidSizeScreen = isMedia('md')
    const isMenuOpen = $menuIsOpen.get()
    this.updateMenuTabindex(isMidSizeScreen, isMenuOpen)

    if (isMidSizeScreen) {
      this.isActive.set(true)
      return
    } else {
      if ($scroll.get().scroll < NarrowHeader.ACTIVE_SCROLL_THRESHOLD) {
        this.isActive.set(false)
      }
    }

    this.isActive.get() || $menuIsOpen.set(false)
  }

  private onActiveStateChange = (isActive: boolean): void => {
    this.classList.toggle('-is-active', isActive)
    const isMidSizeScreen = isMedia('md')
    $menuIsOpen.get() && !isActive && !isMidSizeScreen && $menuIsOpen.set(false)
  }

  private onLogoButtonClick = (event: Event): void => {
    event.preventDefault()
    event.stopPropagation()

    const scrollPos = $scroll.get().scroll
    scroll?.scrollTo(0, {
      easing: eases.inOutQuint,
      duration: Math.max(0.75, (scrollPos / 4e3) * 0.75)
    })
    history.replaceState(null, '', window.location.pathname)
  }

  private getLogoTranslateY(): number {
    return (
      parseFloat(
        getComputedStyle(this.menu!).getPropertyValue('--menu-content-offset')
      ) || 14
    )
  }

  private updateMenuTabindex(t: boolean, i = false): void {
    t || i
      ? this.nav!.forEach(n => n.setAttribute('tabindex', '0'))
      : this.nav!.forEach(n => n.setAttribute('tabindex', '-1'))
  }

  open(isImmediate = false): void {
    if (!this.menu || !this.logo || !this.logoWrapper) return

    $menuIsOpen.set(true)
    const openTimeline = this.menu.open(isImmediate)
    const logoTranslateY = this.getLogoTranslateY()

    this.closeTimeline?.pause()
    this.openTimeline?.cancel()
    this.openTimeline = createTimeline({ autoplay: false })
      .sync(openTimeline, 0)
      .sync(this.logo.showLogotype(), 0)
      .sync(
        waapi.animate(this.logoWrapper, {
          y: `${logoTranslateY * 0.65}cqh`,
          duration: NarrowHeader.DEFAULT_DURATION,
          ease: NarrowHeader.DEFAULT_EASE
        }),
        0
      )
      .play()
  }

  close(isImmediate = false): void {
    if (!this.menu || !this.logo || !this.logoWrapper) return
    $menuIsOpen.set(false)
    const closeTimeline = this.menu.close(isImmediate)
    this.openTimeline?.pause()
    this.closeTimeline?.cancel()
    this.closeTimeline = createTimeline({ autoplay: false })
      .sync(this.logo.hideLogotype(isImmediate), 0)
      .sync(
        waapi.animate(this.logoWrapper, {
          y: 0,
          duration: NarrowHeader.DEFAULT_DURATION,
          ease: NarrowHeader.DEFAULT_EASE
        }),
        0
      )
      .sync(closeTimeline, 0)
      .play()
  }
}

customElements.define('c-narrow-header', NarrowHeader)
