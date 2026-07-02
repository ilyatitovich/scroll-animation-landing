import {
  IntersectionObserverManager,
  isIntersectionReady
} from '@/lib/observer'
import { $fontsIsLoaded, $screen, $scroll, $reducedMotion } from '@/lib/stores'

type EventSubscriber = 'font' | 'screen' | 'intersection'

class Marquee extends HTMLElement {
  static CONFIG = {
    OBSERVER_OPTIONS: { shouldToggle: true },
    ANIMATION: { IDLE_VELOCITY: 1, SCROLL_VELOCITY_MULTIPLIER: 0.5 }
  }

  private container: HTMLElement | null = null
  private pattern: HTMLElement | null = null
  private animationFrameId: number | null = null
  private isPlaying = false
  private currentTranslate = 0
  private prevRepeatCount?: number
  private direction = 1
  private eventUnsubscribers: Map<EventSubscriber, () => void> = new Map()

  constructor() {
    super()
  }

  connectedCallback(): void {
    requestAnimationFrame(() => {
      this.setupDomElements()
      this.setupConfiguration()
      this.bindEvents()
    })
  }

  disconnectedCallback(): void {
    this.cleanup()
  }

  private setupDomElements(): void {
    this.container = this.querySelector('[data-container]')
    this.pattern = this.querySelector('[data-pattern]')

    if (!this.container || !this.pattern) {
      console.warn('Marquee: Missing required DOM elements')
      return
    }
  }

  private setupConfiguration(): void {
    const direction = this.dataset.direction
    this.direction = direction ? Number(direction) : 1
  }

  private bindEvents(): void {
    this.eventUnsubscribers.set(
      'font',
      $fontsIsLoaded.subscribe(this.handleFontsLoaded)
    )
    this.eventUnsubscribers.set('screen', $screen.subscribe(this.handleResize))
    this.eventUnsubscribers.set(
      'intersection',
      isIntersectionReady.subscribe(this.handleIntersectionReady)
    )
  }

  private unbindEvents(): void {
    this.eventUnsubscribers.forEach(unsub => unsub())
    this.eventUnsubscribers.clear()
  }

  private handleFontsLoaded = (isLoaded: boolean) => {
    if (isLoaded) {
      this.repeatPattern()
    }
    this.eventUnsubscribers.get('font')?.()
    this.eventUnsubscribers.delete('font')
  }

  private handleResize = (): void => {
    this.repeatPattern()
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
      Marquee.CONFIG.OBSERVER_OPTIONS
    )
  }

  private handleIntersection = (entry: IntersectionObserverEntry): void => {
    entry && !$reducedMotion.get() ? this.start() : this.stop()
  }

  private onUpdate = (): void => {
    if (!this.pattern || !this.container) return

    const patternWidth = this.pattern.offsetWidth
    const { velocity, direction: scrollDirection } = $scroll.get()
    const s =
      Math.abs(velocity) * Marquee.CONFIG.ANIMATION.SCROLL_VELOCITY_MULTIPLIER

    const n = (scrollDirection === 0 ? 1 : scrollDirection) * -1

    this.currentTranslate +=
      (Marquee.CONFIG.ANIMATION.IDLE_VELOCITY + s) * this.direction * n

    this.currentTranslate <= -patternWidth
      ? (this.currentTranslate += patternWidth)
      : this.currentTranslate >= 0 && (this.currentTranslate -= patternWidth)

    this.container.style.transform = `translate3d(${this.currentTranslate}px, 0, 0)`

    this.animationFrameId = requestAnimationFrame(this.onUpdate)
  }

  private start(): void {
    if (this.isPlaying || !this.container || !this.pattern) return
    this.isPlaying = true
    this.animationFrameId = requestAnimationFrame(this.onUpdate)
  }

  private stop(): void {
    if (!this.isPlaying) return
    this.isPlaying = false
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  private repeatPattern(): void {
    if (!this.pattern || !this.container) return
    const patternWidth = this.pattern.offsetWidth
    const repeatCount = Math.ceil(window.innerWidth / patternWidth) + 1

    if (repeatCount === this.prevRepeatCount) return

    this.prevRepeatCount = repeatCount
    this.container
      .querySelectorAll('[data-clone]')
      .forEach(node => node.remove())

    for (let n = 0; n < repeatCount - 1; n++) {
      const node = this.pattern.cloneNode(true) as HTMLElement
      node.setAttribute('data-clone', '')
      node.setAttribute('aria-hidden', 'true')
      this.container.appendChild(node)
    }

    this.currentTranslate = this.direction === 1 ? -patternWidth : 0
  }

  private cleanup(): void {
    IntersectionObserverManager.unobserve(this)
    this.stop()
    this.container = null
    this.pattern = null
    this.unbindEvents()
  }
}

customElements.define('c-marquee', Marquee)
