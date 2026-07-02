import {
  createTimeline,
  createDrawable,
  eases,
  type DrawableSVGGeometry,
  Timeline
} from 'animejs'

class Cta extends HTMLElement {
  private cta: HTMLElement | null = null
  private icon: HTMLElement | null = null
  private svgDrawable: Array<DrawableSVGGeometry> | null = null
  private svgTimeline: Timeline | null = null

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.icon = this.querySelector('[data-icon]')
    this.cta = this.querySelector('[data-component="cta"]')
    if (this.icon) {
      this.setupTimeline()
      this.bindEvents()
    }
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    if (!this.cta) return
    this.cta.addEventListener('mouseenter', this.onMouseEnter)
  }

  private unbindEvents(): void {
    if (!this.cta) return
    this.cta.removeEventListener('mouseenter', this.onMouseEnter)
  }

  private onMouseEnter = (): void => {
    if (this.svgDrawable) {
      this.svgTimeline?.restart()
    }
  }

  private setupTimeline(): void {
    const paths = this.icon?.querySelectorAll('path')
    if (!paths) return

    this.svgDrawable = createDrawable(paths, 0, 1)
    this.svgTimeline = createTimeline({ autoplay: false })
    this.svgDrawable.forEach((t, e, o) => {
      const a = createTimeline({ autoplay: false })
        .add(t, {
          draw: '1 1',
          duration: 200,
          delay: 20 * (o.length - e - 1),
          ease: eases.inExpo
        })
        .add(t, {
          draw: '0 0',
          delay: 20 * (o.length - e - 1),
          duration: 0
        })
        .add(t, {
          draw: '0 1',
          duration: 500,
          delay: 20 * (o.length - e - 1),
          ease: eases.outExpo
        })
      this.svgTimeline?.sync(a, 0)
    })
  }
}

customElements.define('c-cta', Cta)
