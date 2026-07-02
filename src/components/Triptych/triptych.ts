import { animate, createTimeline, eases, onScroll, splitText } from 'animejs'
import { device, browser } from '@/lib/utils'
import type { Cartography } from '../Cartography/cartography'
import {
  revealBlock,
  revealText,
  initBlocksTween,
  initTextTween
} from '@/lib/animation'

export class Triptych extends HTMLElement {
  static DEFAULT_DURATION = 550
  static DEFAULT_EASE = eases.outExpo

  private splitTextElements: HTMLElement[] = []
  private tweenMedias: HTMLElement[] = []
  private tweenWrapper: HTMLElement | null = null
  private cartography: Cartography | null = null

  private masterTimeline = createTimeline({ autoplay: false })
  private isCartographyReady = false

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.init()
    this.bindEvents()

    customElements.whenDefined('c-cartography').then(() => {
      this.isCartographyReady = true

      if (this.classList.contains('is-inview') && this.cartography) {
        this.cartography.show()
      }
    })
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private init(): void {
    this.cartography = this.querySelector('[data-triptych-cartography]')

    if (browser.isSafari || device.isMobile) {
      const dashedCartography = this.querySelector(
        '[data-tween-dashed-cartography]'
      ) as SVGSVGElement
      dashedCartography.style.opacity = '0.35'
      dashedCartography
        .querySelectorAll('path[stroke-dasharray]')
        .forEach(path => {
          path.removeAttribute('stroke-dasharray')
        })
    }

    this.splitTextElements = Array.from(
      this.querySelectorAll('[data-split-text]')
    )

    this.splitTextElements.forEach(el => {
      splitText(el, {
        words: false,
        chars: false,
        lines: { wrap: true }
      }).addEffect(e => {
        ;(e.lines as HTMLElement[]).forEach(line => {
          Object.assign(line.style, {
            paddingBottom: '0.15em',
            paddingRight: '0.15em',
            position: 'relative',
            marginTop: '-0.15em',
            whiteSpace: 'nowrap'
          })
        })

        const timeleine = createTimeline({
          autoplay: onScroll({
            target: el,
            enter: 'bottom top-=100',
            leave: 'top bottom',
            sync: 0.25
          })
        }).sync(
          revealText(e.lines, {
            duration: Triptych.DEFAULT_DURATION
          }),
          0
        )

        this.masterTimeline.sync(timeleine, 0)

        return timeleine
      })
    })

    this.tweenWrapper = this.querySelector('[data-tween-text-wrapper]')
    if (!this.tweenWrapper) {
      console.error('No Tween Text Wrapper found')
      return
    }

    this.masterTimeline.sync(
      animate(this.tweenWrapper, {
        autoplay: onScroll({
          enter: 'bottom top-=200',
          leave: 'top top+=20%',
          sync: 0.5
        }),
        scale: ['0.1', '1'],
        ease: Triptych.DEFAULT_EASE
      }),
      0
    )

    this.tweenMedias = Array.from(this.querySelectorAll('[data-tween-media]'))

    this.tweenMedias.forEach(media => {
      const cover = media.querySelector('[c-caption-media-cover]')
      const mediaCaption = media.querySelector('[c-caption-media-caption] p')

      if (!cover || !mediaCaption) {
        console.error('No media cover or media caption found')
        return
      }

      initBlocksTween(cover)
      initTextTween(mediaCaption)

      const timeleine = createTimeline({
        autoplay: onScroll({
          target: media,
          enter: 'bottom bottom',
          leave: 'top top',
          sync: 'play'
        })
      })
        .sync(
          revealBlock(cover, {
            duration: Triptych.DEFAULT_DURATION
          }),
          0
        )
        .sync(
          revealText(mediaCaption, {
            duration: Triptych.DEFAULT_DURATION
          }),
          0
        )

      this.masterTimeline.sync(timeleine, 0)
    })
  }

  private bindEvents(): void {
    window.addEventListener('triptych:inview', this.inviewHandler)
    window.addEventListener('triptych:progress', this.onProgress)
  }

  private unbindEvents(): void {
    window.removeEventListener('triptych:inview', this.inviewHandler)
    window.removeEventListener('triptych:progress', this.onProgress)
  }

  private inviewHandler = (e: Event): void => {
    const { target, way } = (e as CustomEvent).detail
    target === this &&
      (way === 'enter'
        ? this.isCartographyReady && this.cartography!.show()
        : (this.isCartographyReady && this.cartography!.hide(),
          this.masterTimeline.reset()))
  }

  private onProgress = (e: Event): void => {
    const { target, progress } = (e as CustomEvent).detail
    target === this &&
      this.isCartographyReady &&
      (this.cartography!.progress = progress)
  }
}

customElements.define('c-triptych', Triptych)
