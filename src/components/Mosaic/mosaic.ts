import {
  eases,
  set,
  spring,
  animate,
  onScroll,
  type JSAnimation,
  stagger
} from 'animejs'

export class Mosaic extends HTMLElement {
  static DEFAULT_EASE = eases.inOut(2)
  static BOUNCE_EASE = (duration: number) => spring({ bounce: 0.214, duration })
  static DEFAULT_DURATION = 700

  private tweenMedias: HTMLElement[] = []
  private splitTextElements: HTMLElement[] = []
  private tweens: JSAnimation[] = []

  constructor() {
    super()
  }
  connectedCallback(): void {
    this.init()
    this.bindEvents()
  }
  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private init(): void {
    this.tweenMedias = Array.from(this.querySelectorAll('[data-tween-media]'))

    this.tweenMedias.forEach(media => {
      set(media, { scale: '0', skewX: '12deg' })

      this.tweens.push(
        animate(media, {
          autoplay: onScroll({
            target: media,
            enter: 'bottom bottom',
            leave: 'top top',
            sync: 'play'
          }),
          scale: ['0', '1'],
          skewX: ['12deg', '0deg'],
          ease: Mosaic.BOUNCE_EASE(0.75 * Mosaic.DEFAULT_DURATION)
        })
      )
    })

    this.splitTextElements = Array.from(
      this.querySelectorAll('[data-split-text] span')
    )

    this.tweens.push(
      animate(this.splitTextElements, {
        autoplay: onScroll({
          enter: 'bottom bottom',
          leave: 'top top',
          sync: 'play'
        }),
        y: ['100%', '0%'],
        opacity: ['0', '1'],
        delay: stagger(50),
        ease: Mosaic.DEFAULT_EASE,
        duration: Mosaic.DEFAULT_DURATION
      })
    )
  }

  private bindEvents(): void {
    window.addEventListener('mosaic:inview', this.inviewHandler)
  }

  private unbindEvents(): void {
    window.removeEventListener('mosaic:inview', this.inviewHandler)
  }

  private inviewHandler = (event: Event): void => {
    const { target, way } = (event as CustomEvent).detail

    if (this === target && way === 'leave') {
      this.tweens.forEach(tween => tween.reset())
    }
  }
}

customElements.define('c-mosaic', Mosaic)
