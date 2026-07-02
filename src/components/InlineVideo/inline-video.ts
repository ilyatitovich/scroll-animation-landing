import {
  IntersectionObserverManager,
  isIntersectionReady
} from '@/lib/observer'

export class InlineVideo extends HTMLElement {
  static CONFIG = {
    OBSERVER_OPTIONS: { shouldToggle: true },
    DEPENDENCIES: ['mux-video'],
    VIDEO_ELEMENT_SELECTOR: 'mux-video'
  }

  private dependenciesLoaded = Promise.all(
    InlineVideo.CONFIG.DEPENDENCIES.map(el => customElements.whenDefined(el))
  )

  private video: HTMLVideoElement | null = null
  private unsubIntersection?: () => void

  connectedCallback(): void {
    this.init()
  }

  disconnectedCallback(): void {
    this.cleanup()
  }

  private async init(): Promise<void> {
    await this.dependenciesLoaded
    requestAnimationFrame(() => {
      this.setupVideoElement()
      this.bindEvents()
    })
  }

  private bindEvents(): void {
    this.unsubIntersection = isIntersectionReady.subscribe(
      this.handleIntersectionReady
    )
  }

  private unbindEvents(): void {
    this.unsubIntersection?.()
  }

  private handleIntersectionReady = (isReady: boolean): void => {
    if (isReady) {
      this.setupIntersectionObserver()
    }
  }

  private setupVideoElement(): void {
    this.video = this.querySelector(InlineVideo.CONFIG.VIDEO_ELEMENT_SELECTOR)

    if (!this.video) {
      console.error('InlineVideo: No video element found')
      return
    }

    this.video.autoplay = false
    this.video.muted = true
    this.video.loop = true
  }

  private setupIntersectionObserver(): void {
    if (this.video) {
      IntersectionObserverManager.observe(
        this,
        this.handleIntersection,
        InlineVideo.CONFIG.OBSERVER_OPTIONS
      )
    }
  }

  private handleIntersection = (
    _: IntersectionObserverEntry,
    isInView: boolean
  ): void => {
    isInView ? this.playVideo() : this.pauseVideo()
  }

  private async playVideo(): Promise<void> {
    if (this.video)
      try {
        this.video.paused && (await this.video.play())
      } catch (e) {
        console.warn('InlineVideo: Could not play video:', e)
      }
  }

  private pauseVideo(): void {
    if (this.video && this.video.paused) {
      this.video.pause()
    }
  }

  private cleanup(): void {
    IntersectionObserverManager.unobserve(this)
    this.pauseVideo()
    this.video = null
    this.unbindEvents()
  }
}

customElements.define('c-inline-video', InlineVideo)
