import { createTimeline, stagger, type Timeline, waapi } from 'animejs'
import { NarrowHeader } from '../NarrowHeader/narrow-header'

export class MenuHeader extends HTMLElement {
  static DEFAULT_EASE = NarrowHeader.DEFAULT_EASE
  static DEFAULT_DURATION = NarrowHeader.DEFAULT_DURATION

  private inner: Element | null = null
  private tweenChild: NodeListOf<Element> | null = null
  private openTimeline: Timeline | null = null
  private closeTimeline: Timeline | null = null
  private resizeObserver: ResizeObserver | null = null
  private isOpen = false

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.inner = this.querySelector('[data-menu-inner]')
    this.tweenChild = this.querySelectorAll('[data-tween-child]')
    waapi.animate(this.tweenChild, { opacity: 0, scale: 0.9, duration: 0 })
    this.bindEvents()
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    if (!this.inner) return
    this.resizeObserver = new ResizeObserver(this.onResize)
    this.resizeObserver.observe(this.inner)
  }

  private unbindEvents(): void {
    this.resizeObserver?.disconnect()
    this.resizeObserver = null
  }

  private onResize = (): void => {
    if (!this.isOpen) return
    const height = this.getNaturalHeight()
    this.style.height = `${height}px`
  }

  private getNaturalHeight(): number {
    return (this.inner as HTMLElement).offsetHeight
  }

  open(immediate = false): Timeline {
    this.isOpen = true
    const height = this.getNaturalHeight()
    this.closeTimeline?.pause()
    this.openTimeline = createTimeline({
      autoplay: false,
      onBegin: () => {
        this.style.visibility = 'visible'
      }
    })
      .sync(
        waapi.animate(this, {
          height: height,
          duration: immediate ? 0 : MenuHeader.DEFAULT_DURATION,
          ease: MenuHeader.DEFAULT_EASE,
          autoplay: false
        }),
        0
      )
      .sync(
        waapi.animate(this.tweenChild!, {
          opacity: 1,
          scale: 1,
          duration: immediate ? 0 : MenuHeader.DEFAULT_DURATION * 0.65,
          autoplay: false,
          ease: MenuHeader.DEFAULT_EASE,
          delay: stagger(immediate ? 0 : 15)
        }),
        immediate ? 0 : MenuHeader.DEFAULT_DURATION * 0.3
      )
    return this.openTimeline
  }

  close(immediate = false): Timeline {
    this.isOpen = false
    this.openTimeline?.pause()
    this.closeTimeline = createTimeline({
      autoplay: false,
      onComplete: () => {
        this.style.visibility = 'hidden'
        this.style.height = '0'
      }
    })
      .sync(
        waapi.animate(this, {
          height: 0,
          duration: immediate ? 0 : MenuHeader.DEFAULT_DURATION,
          ease: MenuHeader.DEFAULT_EASE,
          autoplay: false
        }),
        0
      )
      .sync(
        waapi.animate(this.tweenChild!, {
          opacity: 0,
          scale: 0.9,
          duration: immediate ? 0 : MenuHeader.DEFAULT_DURATION * 0.65,
          ease: MenuHeader.DEFAULT_EASE,
          delay: stagger(immediate ? 0 : 25, { from: 'last' }),
          autoplay: false
        }),
        0
      )
    return this.closeTimeline
  }
}

customElements.define('c-menu-header', MenuHeader)
