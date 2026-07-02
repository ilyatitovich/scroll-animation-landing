import { addDelegatedListener } from '@/lib/utils/events.js'
import { appConfig } from '@/lib/config.js'
import { FocusTrapController } from '@/lib/utils'

type FocusTrapOptions = {
  onActivate: () => void
  onPostActivate: () => void
  onDeactivate: () => void
  onPostDeactivate: () => void
  clickOutsideDeactivates: boolean
  initialFocus?: boolean
}

export default class Modal extends HTMLElement {
  static CONFIG = {
    CSS_CLASSES: { ACTIVE: 'is-active', MODAL_OPEN: 'has-modal-open' },
    ATTRIBUTES: {
      MODAL_NAME: 'modalName',
      ARIA_HIDDEN: 'aria-hidden',
      ARIA_EXPANDED: 'aria-expanded'
    },
    SELECTORS: { TOGGLER_SUFFIX: '-toggler', TARGET_SUFFIX: '-target' },
    FOCUS_TRAP: { VISIBILITY_CHECK_INTERVAL: 5 }
  }

  private unbindToggleEvent: AbortController | null = null
  private focusTrap: FocusTrapController | null = null
  private name: string
  private _selector: string
  private togglers: NodeListOf<HTMLElement> | null = null
  private isOpen: boolean = false
  private isAnimating: boolean = false
  protected focusTrapOptions: FocusTrapOptions

  onOpen?(args: any): void
  onClose?(args: any): void
  onActivate?(): void
  onDeactivate?(): void

  constructor() {
    super()
    this.name = this.dataset[Modal.CONFIG.ATTRIBUTES.MODAL_NAME] ?? ''
    this._selector = `[data-${this.name}${Modal.CONFIG.SELECTORS.TOGGLER_SUFFIX}]`
    this.focusTrapOptions = this.createFocustrapOptions()
  }

  connectedCallback(): void {
    this.initModalElements()
    this.bindEvents()
    this.initFocusTrap()
  }

  disconnectedCallback() {
    this.cleanup()
  }

  initModalElements(): void {
    this.togglers = document.querySelectorAll(
      `[data-${this.name}${Modal.CONFIG.SELECTORS.TOGGLER_SUFFIX}]`
    )
  }

  createFocustrapOptions(): FocusTrapOptions {
    return {
      onActivate: this.handleFocusTrapActivate,
      onPostActivate: this.handleFocusTrapPostActivate,
      onDeactivate: this.handleFocusTrapDeactivate,
      onPostDeactivate: this.handleFocusTrapPostDeactivate,
      clickOutsideDeactivates: true,
      initialFocus: false
    }
  }

  initFocusTrap(): void {
    this.focusTrap = new FocusTrapController(this, this.focusTrapOptions)
  }

  private handleFocusTrapActivate = (): void => {
    this.activateModal()
    this.isAnimating = false
    this.onActivate?.()
  }

  private handleFocusTrapPostActivate = (): void => {
    this.updateTogglerStates(true)
  }

  private handleFocusTrapDeactivate = (): void => {
    this.deactivateModal()
    this.isAnimating = false
    this.dispatchModalEvent(appConfig.MODAL_CLOSE)
    this.onDeactivate?.()
  }

  private handleFocusTrapPostDeactivate = (): void => {
    this.setAttribute(Modal.CONFIG.ATTRIBUTES.ARIA_HIDDEN, 'true')
    this.updateTogglerStates(false)
  }

  private activateModal(): void {
    const { ACTIVE, MODAL_OPEN } = Modal.CONFIG.CSS_CLASSES
    this.classList.add(ACTIVE)
    document.documentElement.classList.add(MODAL_OPEN, `has-${this.name}-open`)
    this.setAttribute(Modal.CONFIG.ATTRIBUTES.ARIA_HIDDEN, 'false')
    this.isOpen = true
  }

  private deactivateModal(): void {
    const { ACTIVE, MODAL_OPEN } = Modal.CONFIG.CSS_CLASSES
    this.classList.remove(ACTIVE)
    document.documentElement.classList.remove(
      MODAL_OPEN,
      `has-${this.name}-open`
    )
    this.isOpen = false
  }

  private updateTogglerStates(isExpanded: boolean): void {
    this.togglers!.forEach(el => {
      el.setAttribute(Modal.CONFIG.ATTRIBUTES.ARIA_EXPANDED, String(isExpanded))
    })
  }

  private dispatchModalEvent(event: string): void {
    window.dispatchEvent(new CustomEvent(event, { detail: this }))
  }

  private bindEvents(): void {
    window.addEventListener(appConfig.VISIT_START, this.handleVisitStart)
    window.addEventListener(appConfig.MODAL_OPEN, this.handleOtherModalOpen)
    window.addEventListener(
      appConfig.NAVIGATION_INIT,
      this.handleNavigationInitialized
    )
    window.addEventListener(
      appConfig.NAVIGATION_UPDATED,
      this.handleNavigationUpdated
    )
    this.unbindToggleEvent = addDelegatedListener(
      document.body,
      'click',
      this._selector,
      this.handleToggle
    )
  }

  private unbindEvents(): void {
    window.removeEventListener(appConfig.VISIT_START, this.handleVisitStart)
    window.removeEventListener(appConfig.MODAL_OPEN, this.handleOtherModalOpen)
    window.removeEventListener(
      appConfig.NAVIGATION_INIT,
      this.handleNavigationInitialized
    )
    window.removeEventListener(
      appConfig.NAVIGATION_UPDATED,
      this.handleNavigationUpdated
    )
    this.unbindToggleEvent?.abort()
  }

  private handleToggle = (event: Event): void => {
    if (!this.isAnimating) {
      this.isAnimating = true
    }

    this.classList.contains(Modal.CONFIG.CSS_CLASSES.ACTIVE)
      ? this.close({ event })
      : this.open({ event })
  }

  private handleVisitStart = (): void => {
    this.close()
  }

  private handleOtherModalOpen = (event: Event): void => {
    if ((event as CustomEvent).detail !== this) {
      this.close()
    }
  }

  private handleNavigationUpdated = (): void => {
    this.initFocusTrap()
  }

  private handleNavigationInitialized = (): void => {
    this.initFocusTrap()
  }

  open(args?: any): void {
    if (!this.isOpen) {
      this.focusTrap?.activate()
    }
    this.dispatchModalEvent(appConfig.MODAL_OPEN)
    this.onOpen?.(args)
  }

  close(args?: any): void {
    if (this.isOpen) {
      this.focusTrap?.deactivate()
    }
    this.dispatchModalEvent(appConfig.MODAL_CLOSE)
    this.onClose?.(args)
  }

  rebindTogglers(): void {
    this.initModalElements()
  }

  private cleanup(): void {
    this.unbindEvents()
    this.cleanupFocusTrap()
  }

  private cleanupFocusTrap(): void {
    this.focusTrap?.deactivate()
    this.focusTrap = null
  }
}

customElements.define('c-modal', Modal)
