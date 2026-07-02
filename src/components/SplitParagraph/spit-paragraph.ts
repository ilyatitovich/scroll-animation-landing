import { splitText } from 'animejs'
import {
  IntersectionObserverManager,
  isIntersectionReady
} from '@/lib/observer'
import { $fontsIsLoaded } from '@/lib/stores'
import { $reducedMotion } from '@/lib/stores'

export class SplitParagraph extends HTMLElement {
  static CONFIG = {
    OBSERVER_OPTIONS: { shouldToggle: true }
  }
  private content: HTMLCollection | null = null
  private splitTextElements: HTMLElement[] = []
  private splittedElements: any[] = []
  private hasPlayed = false
  private eventUnsubscribers = new Map<'fonts' | 'intersection', () => void>()

  connectedCallback(): void {
    this.init()
  }

  disconnectedCallback(): void {
    this.cleanup()
  }

  private init(): void {
    requestAnimationFrame(() => {
      this.setupDomElements()
      this.bindEvents()
    })
  }

  private setupDomElements(): void {
    this.content = this.children

    if (!this.content || this.content.length === 0) {
      console.warn('SplitParagraph: Missing required DOM elements')
      return
    }

    this.splitTextElements = Array.from(this.content).filter(
      el => el instanceof HTMLElement
    )
  }

  private bindEvents(): void {
    this.eventUnsubscribers.set(
      'fonts',
      $fontsIsLoaded.subscribe(this.handleFontsLoaded)
    )

    this.eventUnsubscribers.set(
      'intersection',
      isIntersectionReady.subscribe(this.handleIntersectionReady)
    )
  }

  private unbindEvents(): void {
    this.eventUnsubscribers.forEach(unsub => unsub())
    this.eventUnsubscribers.clear()
  }

  private handleIntersectionReady = (isReady: boolean): void => {
    if (isReady) {
      this.setupIntersectionObserver()
    }
  }

  private setupIntersectionObserver(): void {
    IntersectionObserverManager.observe(
      this,
      this.handleIntersection,
      SplitParagraph.CONFIG.OBSERVER_OPTIONS
    )
  }

  private handleIntersection = (entry: IntersectionObserverEntry): void => {
    if (entry && !$reducedMotion.get()) {
      this.play()
    }
  }

  private handleFontsLoaded = (isLoaded: boolean): void => {
    if (isLoaded) {
      this.eventUnsubscribers.get('fonts')?.()
      this.eventUnsubscribers.delete('fonts')
      this.setupSplitText()
    }
  }

  private setupSplitText(): void {
    if (this.splitTextElements.length !== 0) {
      this.splitTextElements.forEach(t => {
        splitText(t, {
          words: false,
          chars: false,
          lines: { wrap: true }
        }).addEffect(
          e => (
            e.$target
              .querySelectorAll('[data-line]')
              .forEach((el: HTMLElement) => {
                const line = el.getAttribute('data-line') || '0'
                el.style.setProperty('--line-index', line)
                const parrent = el.parentElement
                if (parrent) {
                  parrent.style.overflow = ''
                }
              }),
            this.splittedElements.push(e),
            () => {}
          )
        )
      })
    }
  }

  private play(): void {
    if (!this.content) return
    if (this.hasPlayed) return

    this.hasPlayed = true
    this.classList.add('is-inview')
    IntersectionObserverManager.unobserve(this)
  }

  private cleanup(): void {
    IntersectionObserverManager.unobserve(this)
    this.splittedElements.forEach(t => {
      typeof t.revert == 'function' && t.revert()
    })

    this.splittedElements = []
    this.content = null
    this.splitTextElements = []
    this.hasPlayed = false
    this.unbindEvents()
  }
}

customElements.define('c-split-paragraph', SplitParagraph)
