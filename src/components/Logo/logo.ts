import { waapi, eases, stagger, WAAPIAnimation } from 'animejs'

export class Logo extends HTMLElement {
  static DEFAULT_EASE = waapi.convertEase(eases.inOutQuart)
  private logo: HTMLElement | null = null

  constructor() {
    super()
    this.logo = this.querySelector('[data-logotype]')
    if (this.classList.contains('-is-collapsed')) {
      this.hideLogotype(true)
    }
  }

  public showLogotype(isImmediate = false): WAAPIAnimation {
    const svgPathElements = this.logo!.querySelectorAll('path')
    this.classList.add('-logotype-visible')
    return waapi.animate(svgPathElements, {
      y: '0px',
      opacity: 1,
      duration: isImmediate ? 0 : 800,
      delay: stagger(50, { use: 'data-svg-line-index' }),
      ease: Logo.DEFAULT_EASE
    })
  }

  public hideLogotype(isImmediate = false): WAAPIAnimation {
    const svgPathElements = this.logo!.querySelectorAll('path')
    this.classList.remove('-logotype-visible')
    return waapi.animate(svgPathElements, {
      y: '100px',
      opacity: 0,
      duration: isImmediate ? 0 : 500,
      delay: stagger(20, { from: 'last', use: 'data-svg-line-index' }),
      ease: Logo.DEFAULT_EASE
    })
  }
}

customElements.define('c-logo', Logo)
