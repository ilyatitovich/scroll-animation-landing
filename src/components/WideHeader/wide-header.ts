import { eases } from 'animejs'
import { $scroll } from '@/lib/stores'
import { scroll } from '@/lib/scroll'

export class WideHeader extends HTMLElement {
  static ACTIVE_SCROLL_THRESHOLD = 100
  private isActive = false
  private _unsubStore?: () => void
  private focusableElements: NodeListOf<HTMLElement> | [] = []

  connectedCallback(): void {
    this.focusableElements = this.querySelectorAll<HTMLElement>(
      'a, button, select, textarea, input'
    )
    this.bindEvents()
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    this._unsubStore = $scroll.subscribe(this.onScroll)
    this.focusableElements.forEach(el =>
      el.addEventListener('focus', this.onFocusableElementFocus)
    )
  }

  private unbindEvents(): void {
    this._unsubStore?.()
    this.focusableElements.forEach(el =>
      el.removeEventListener('focus', this.onFocusableElementFocus)
    )
  }

  private onScroll = ({ scroll }: { scroll: number }): void => {
    const isVisible = scroll < WideHeader.ACTIVE_SCROLL_THRESHOLD

    if (this.isActive !== isVisible) {
      this.classList.toggle('-is-active', isVisible)
      this.isActive = isVisible
    }
  }

  private onFocusableElementFocus = (): void => {
    if (!this.classList.contains('-is-active')) {
      const scrollPos = $scroll.get().scroll
      const duration = Math.max(0.75, (scrollPos / 4e3) * 0.75)
      scroll?.scrollTo(0, { easing: eases.inOutQuint, duration })
    }
  }
}

customElements.define('c-wide-header', WideHeader)
