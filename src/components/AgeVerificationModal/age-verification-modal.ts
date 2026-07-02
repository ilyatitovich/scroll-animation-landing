import Modal from '../Modal/modal'
import { $ageIsVerified } from '@/lib/stores'
import { ageConfig } from '@/lib/config'

export class AgeVerificationModal extends Modal {
  private verifyButton: HTMLElement | null = null
  private denyButton: HTMLElement | null = null

  constructor() {
    super()
  }

  connectedCallback(): void {
    super.connectedCallback()
    this.verifyButton = this.querySelector('[data-verify]')
    this.denyButton = this.querySelector('[data-deny]')
    this.bindCustomEvents()
    this.checkVerification()
  }

  disconnectedCallback(): void {
    super.disconnectedCallback()
  }

  private bindCustomEvents(): void {
    this.verifyButton?.addEventListener('click', this.verify, {
      once: true
    })
    this.denyButton?.addEventListener('click', this.deny, {
      once: true
    })
  }

  private checkVerification(): void {
    $ageIsVerified.get() ? this.showContent() : this.open()
  }

  private verify = (): void => {
    $ageIsVerified.set(true)
    this.close()
    this.showContent()
  }

  private deny = (): void => {
    window.location.href = 'https://www.google.com'
  }

  private showContent(): void {
    document.getElementById('background')?.classList.remove('hidden')
    document.getElementById('swup')!.style.visibility = 'visible'
    document.documentElement.classList.add(ageConfig.AGE_VERIFICATION_DONE)
  }
}

customElements.define('c-age-verification-modal', AgeVerificationModal)
