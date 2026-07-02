import type { StoryChapter } from '../StoryChapter/story-chapter'
import { Cartography } from '../Cartography/cartography'

export class Story extends HTMLElement {
  private chapters: StoryChapter[] = []
  private cartography: Cartography | null = null
  private chaptersCount: number = 0
  private isCartographyReady: boolean = false

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.chapters = Array.from(this.querySelectorAll('c-story-chapter'))
    this.chaptersCount = this.chapters.length
    this.cartography = this.querySelector('[data-story-cartography]')
    this.bindEvents()
    customElements
      .whenDefined('c-story-chapter')
      .then(() => this.initChapters())

    this.cartography &&
      customElements.whenDefined('c-cartography').then(() => {
        this.isCartographyReady = true
        if (this.classList.contains('is-inview')) {
          this.cartography!.show()
        }
      })
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private initChapters(): void {
    this.chapters.forEach((chapter, index) => {
      index === 0 ? chapter?.show?.(true, true) : chapter?.hide?.(true, true)
    })
  }

  private bindEvents(): void {
    window.addEventListener('story:progress', this.onProgress)
    window.addEventListener('story:inview', this.onInview)
  }

  private unbindEvents(): void {
    window.removeEventListener('story:progress', this.onProgress)
    window.removeEventListener('story:inview', this.onInview)
  }

  private onInview = (e: Event): void => {
    const { target, way } = (e as CustomEvent).detail
    this === target &&
      this.isCartographyReady &&
      (way === 'enter' ? this.cartography!.show() : this.cartography!.hide())
  }

  private onProgress = (e: Event): void => {
    // Get progress infor from LocomotiveScroll
    const { target, progress } = (e as CustomEvent).detail
    this === target &&
      (this.isCartographyReady && (this.cartography!.progress = progress),
      this.updateChaptersVisibility(progress))
  }

  private updateChaptersVisibility(progress: number): void {
    this.chapters.forEach((chapter, index) => {
      const isFirst = index === 0
      const isLast = index === this.chaptersCount - 1

      const start = index / this.chaptersCount
      const end = (index + 1) / this.chaptersCount

      let shouldShow = false

      if (progress === 0 && isFirst) {
        shouldShow = true
      } else if (progress === 1 && isLast) {
        shouldShow = true
      } else if (progress > 0 && progress < 1) {
        shouldShow = progress >= start && progress < end
      }

      if (shouldShow) {
        chapter?.show?.()
      } else {
        chapter?.hide?.()
      }
    })
  }
}

customElements.define('c-story', Story)
