import { $screen } from '../../lib/stores/screen'

export class InlineContainer extends HTMLElement {
  private CONFIG = {
    CSS_VARS: {
      WIDTH: '--cq-width',
      HEIGHT: '--cq-height',
      MIN: '--cq-min',
      MAX: '--cq-max'
    }
  }

  private dimensions = { width: 0, height: 0 }
  private unsubScreenStore?: () => void

  public connectedCallback(): void {
    requestAnimationFrame(() => {
      this.updateDimensions()
      this.bindEvents()
    })
  }

  public disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    this.unsubScreenStore = $screen.subscribe(this.updateDimensions)
  }

  private unbindEvents(): void {
    this.unsubScreenStore?.()
  }

  private updateDimensions = (): void => {
    const { width, height } = this.getBoundingClientRect()
    this.setDimensions(width, height)
  }

  private setDimensions(width: number, height: number): void {
    this.dimensions.width = width
    this.dimensions.height = height
    this.updateCSSVariables()
  }

  private updateCSSVariables(): void {
    const minDimension = Math.min(this.dimensions.width, this.dimensions.height)
    const maxDimension = Math.max(this.dimensions.width, this.dimensions.height)

    this.style.setProperty(
      this.CONFIG.CSS_VARS.WIDTH,
      `${this.dimensions.width}px`
    )
    this.style.setProperty(
      this.CONFIG.CSS_VARS.HEIGHT,
      `${this.dimensions.height}px`
    )
    this.style.setProperty(this.CONFIG.CSS_VARS.MIN, `${minDimension}px`)
    this.style.setProperty(this.CONFIG.CSS_VARS.MAX, `${maxDimension}px`)
  }
}

customElements.define('c-inline-container', InlineContainer)
