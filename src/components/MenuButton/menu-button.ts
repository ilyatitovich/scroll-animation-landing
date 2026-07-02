import { $menuIsOpen } from '@/lib/stores'

class MenuButton extends HTMLElement {
  private button: HTMLButtonElement | null = null
  private _unsubMenuStore?: () => void

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.button = this.querySelector('button')
    this.bindEvents()
  }

  disconnectedCallback(): void {
    this.unbindEvents()
  }

  private bindEvents(): void {
    if (!this.button) return
    this.button.addEventListener('click', this.onButtonClick)
    this._unsubMenuStore = $menuIsOpen.subscribe(isOpen => {
      this.classList.toggle('-is-opened', isOpen)
    })
  }

  private unbindEvents(): void {
    if (!this.button) return
    this.button.removeEventListener('click', this.onButtonClick)
    this._unsubMenuStore?.()
  }

  private onButtonClick = (event: Event) => {
    event.preventDefault()
    $menuIsOpen.set(!$menuIsOpen.get())
  }
}

customElements.define('c-menu-button', MenuButton)
