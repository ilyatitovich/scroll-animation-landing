import Modal from '../Modal/modal'
import MuxPlayer from '@mux/mux-player'

export class VideoModal extends Modal {
  private _slot: HTMLElement | null = null
  private template: HTMLTemplateElement | null = null
  private playerAttributes = [
    'playback-id',
    'video-id',
    'video-title',
    'metadata-viewer-user-id'
  ]

  constructor() {
    super()
  }

  connectedCallback(): void {
    super.connectedCallback()

    this._slot = this.querySelector('[data-modal-slot]')
    this.template = this.querySelector('template')
    this.onOpen = this.handleOpen
    this.onClose = this.handleClose

    window.addEventListener('keydown', this.handleKeyDown)
  }

  disconnectedCallback(): void {
    super.disconnectedCallback()
    window.removeEventListener('keydown', this.handleKeyDown)
  }

  private handleOpen = (e: any): void => {
    if (!e?.event || !this.template || !this._slot) return

    const i = e.event.target
    const a = this.template.content.cloneNode(true) as HTMLElement
    const videoPlayer = a.querySelector(
      '[data-video-player]'
    ) as HTMLVideoElement

    if (videoPlayer) {
      this.playerAttributes.forEach(attr => {
        const attrValue = i.getAttribute(`data-${attr}`)
        attrValue && videoPlayer.setAttribute(attr, attrValue)
      })
    }

    this._slot.firstElementChild?.remove()
    this._slot.appendChild(a)
    requestAnimationFrame(() => {
      videoPlayer?.play()
    })
  }

  private handleClose = (): void => {
    if (!this._slot) return
    ;(this._slot.querySelector('mux-player') as MuxPlayer)?.pause()
    this._slot.firstElementChild?.remove()
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      this.handleClose()
    }
  }
}

customElements.define('c-video-modal', VideoModal)
