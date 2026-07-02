import { animate, eases, type JSAnimation, set, stagger } from 'animejs'
import { atom } from 'nanostores'
import { device } from '@/lib/utils'
import { mapRangeClamped } from '@/lib/utils'

export class Cartography extends HTMLElement {
  static DEFAULT_EASE = eases.inOut(2)
  static DEFAULT_DURATION = 1500
  static PARALLAX_MAX_OFFSET = 400
  private svg: SVGSVGElement | null = null
  private group: SVGGElement | null = null
  private paths: SVGPathElement[] = []
  private _progress = 0
  private disabled: boolean = false
  private scaleAnimation: JSAnimation | null = null
  private opacityAnimation: JSAnimation | null = null
  private isVisible = false
  private isActive = atom(false)
  private unsubIsActiveState?: () => void

  set progress(value: number) {
    this._progress = Math.max(0, Math.min(1, value))
    this.style.setProperty('--parallax-progress', `${this._progress}`)
  }

  get progress() {
    return this._progress
  }

  connectedCallback(): void {
    if (device.isMobile || device.isTablet) {
      this.disabled = true
      return
    }
    this.init()
    this.bindEvents()
  }

  disconnectedCallback(): void {
    if (!this.disabled) {
      this.unbindEvents()
    }
  }

  private bindEvents(): void {
    this.unsubIsActiveState = this.isActive.subscribe(this.handleActiveState)
    window.addEventListener('cartography:inview', this.inviewHandler)
  }

  private unbindEvents() {
    this.scaleAnimation?.cancel()
    this.opacityAnimation?.cancel()
    this.unsubIsActiveState?.()
    window.removeEventListener('cartography:inview', this.inviewHandler)
  }

  private init(): void {
    if (!this.disabled) {
      this.svg = this.querySelector('svg')

      if (!this.svg) {
        console.warn('Cartography: No SVG found in slot')
        return
      }

      this.paths = Array.from(this.svg.querySelectorAll('path'))
      this.group = this.svg.querySelector('g')

      if (!this.group) {
        this.group = document.createElementNS('http://www.w3.org/2000/svg', 'g')

        this.svg.appendChild(this.group)

        const totalPaths = this.paths.length
        const maxOffset = Cartography.PARALLAX_MAX_OFFSET

        this.paths.forEach((path, index) => {
          this.group!.appendChild(path)

          path.setAttribute('fill', 'var(--color-green-light, currentColor)')
          path.setAttribute('stroke', 'var(--color-white)')
          path.setAttribute('stroke-width', '1px')

          const normalizedIndex = mapRangeClamped(
            index,
            0,
            totalPaths - 1,
            0,
            1
          )
          const indexProgress = index / (totalPaths - 1 || 1)
          const parallaxRange = maxOffset * (1 - indexProgress * 0.5)

          path.style.setProperty('--parallax-range', `${parallaxRange}px`)
          path.style.transform =
            'translateY(calc((var(--parallax-progress, 0.5) * 2 - 1) * var(--parallax-range)))'
          path.style.transformBox = 'fill-box'
          path.style.transformOrigin = 'center'
          path.setAttribute('data-target-opacity', `${normalizedIndex}`)

          set(path, { opacity: 0 })
        })
      }
      this.style.setProperty('--parallax-progress', '0.5')
      set(this.group, {
        transformOrigin: 'left',
        scale: '0.95',
        willChange: 'transform'
      })
    }
  }

  hide(): void {
    if (this.disabled || !this.group || !this.isVisible) return

    this.isVisible = false
    const t = this.paths.length

    this.scaleAnimation?.cancel()
    this.opacityAnimation?.cancel()

    this.scaleAnimation = animate(this.group, {
      scale: '0.95',
      duration: Cartography.DEFAULT_DURATION + t * 20,
      ease: Cartography.DEFAULT_EASE
    })

    this.opacityAnimation = animate(this.paths, {
      opacity: '0',
      delay: stagger(30),
      duration: Cartography.DEFAULT_DURATION,
      ease: Cartography.DEFAULT_EASE
    })
  }

  show(): void {
    if (this.disabled || !this.group || this.isVisible) return

    this.isVisible = true
    const totalPaths = this.paths.length

    this.scaleAnimation?.cancel()
    this.opacityAnimation?.cancel()

    this.scaleAnimation = animate(this.group, {
      scale: 1,
      duration: Cartography.DEFAULT_DURATION + totalPaths * 20,
      ease: Cartography.DEFAULT_EASE
    })

    this.opacityAnimation = animate(this.paths, {
      // @ts-ignore
      opacity: el => el?.getAttribute('data-target-opacity') ?? '1',
      duration: Cartography.DEFAULT_DURATION,
      delay: stagger(30, { from: 'last' }),
      ease: Cartography.DEFAULT_EASE
    })
  }

  handleActiveState = (isActive: boolean): void => {
    isActive ? this.show() : this.hide()
  }

  inviewHandler = (event: Event): void => {
    const { target, way } = (event as CustomEvent).detail
    if (target === this) {
      this.isActive.set(way === 'enter')
    }
  }
}

customElements.define('c-cartography', Cartography)
