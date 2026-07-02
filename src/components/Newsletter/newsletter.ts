import { Form, type SuccesDisplayMethod } from '@/lib/form'
import { actions } from 'astro:actions'

export class Newsletter extends HTMLElement {
  private formElement: HTMLFormElement | null = null

  private isCapthaEnabled = false
  private siteKey = import.meta.env.PUBLIC_RECAPTCHA_SITE_KEY
  private captchaAction = 'newsletter_signup'
  private shouldShowInlineErrors = true
  private isPreserveForm = true
  private successMessage = 'Thank you for subscribing!'
  private successDisplay: SuccesDisplayMethod = 'replace'

  private form: Form | null = null

  constructor() {
    super()
  }

  connectedCallback(): void {
    this.formElement = this.querySelector('#newsletter')
    if (!this.formElement) {
      console.error('No from element found')
      return
    }

    this.form = new Form(this.formElement, {
      action: actions.newsletter,
      captcha:
        this.isCapthaEnabled && this.siteKey && this.captchaAction
          ? { enabled: true, siteKey: this.siteKey, action: this.captchaAction }
          : undefined,
      showInlineErrors: this.shouldShowInlineErrors,
      preserveFormOnError: this.isPreserveForm,
      successDisplay: this.successDisplay,
      defaultSuccessMessage: this.successMessage
    })
  }

  disconnectedCallback(): void {
    this.form?.destroy()
    this.form = null
  }
}

customElements.define('c-newsletter', Newsletter)
