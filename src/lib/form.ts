import { captchaActionField, captchaTokenField, getCaptchaToken } from './utils'
import { isZodError, getUserFriendlyMessage } from './utils'

export type SuccesDisplayMethod = 'replace' | 'banner'

type Captcha = {
  enabled: boolean
  siteKey: string
  action: string
}

type FormConfig = {
  captcha?: Captcha
  showInlineErrors?: boolean
  preserveFormOnError?: boolean
  successMessage?: string
  successDisplay?: SuccesDisplayMethod
  action?: (input: any) => Promise<any>
  defaultSuccessMessage?: string
  onSuccess?: (args: any) => Promise<void>
  onError?: (message: string) => void
  onConfirm?: () => void
}

export class Form {
  private form: HTMLFormElement | null = null
  private config: FormConfig
  private captchaLoaded = false
  private submitButton: HTMLButtonElement | null = null
  private errorContainer: HTMLElement | null = null
  private successContainer: HTMLElement | null = null
  private formBody: HTMLElement | null = null
  private isSubmitting = false

  constructor(form: HTMLFormElement, config: Partial<FormConfig>) {
    this.form = form
    const {
      successDisplay = 'banner',
      defaultSuccessMessage = 'Form submitted successfully!',
      ...rest
    } = config

    if (import.meta.env.DEV) {
      console.log('Initializing form with config:', config)
    }

    this.config = {
      successDisplay,
      defaultSuccessMessage,
      ...rest
    }

    this.init()
  }

  private async init(): Promise<void> {
    if (!this.form) return
    this.submitButton = this.form.querySelector('button[type="submit"]')
    this.errorContainer = this.form.querySelector('[data-error-container]')
    this.successContainer = this.form.querySelector('[data-success-container]')
    this.formBody = this.form.querySelector('[data-form-body]')
    this.config.captcha?.enabled && (await this.loadCaptchaScript())
    this.form.addEventListener('submit', this.handleSubmit)
  }

  destroy(): void {
    this.form?.removeEventListener('submit', this.handleSubmit)
  }

  private loadCaptchaScript(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.captchaLoaded || window.grecaptcha) {
        this.captchaLoaded = true
        resolve()
        return
      }

      if (!this.config.captcha?.siteKey) {
        reject(new Error('Captcha site key is required'))
        return
      }

      const captchaScript = document.createElement('script')
      captchaScript.src = `https://www.google.com/recaptcha/api.js?render=${this.config.captcha.siteKey}`

      captchaScript.addEventListener('load', () => {
        this.captchaLoaded = true
        resolve()
      })
      captchaScript.addEventListener('error', reject)
      document.head.append(captchaScript)
    })
  }

  private ensureErrorContainer(): void {
    if (!this.form) return

    if (this.errorContainer || this.config.showInlineErrors === false) {
      return
    }

    // Try to find existing container
    const existingContainer = this.form?.querySelector<HTMLElement>(
      '[data-error-container]'
    )

    if (existingContainer) {
      this.errorContainer = existingContainer
      return
    }

    const template = this.form.querySelector<HTMLTemplateElement>(
      'template[data-success-template]'
    )

    if (template?.content?.firstElementChild) {
      const container = template.content.firstElementChild.cloneNode(
        true
      ) as HTMLElement

      const errorContainer = this.form.querySelector('[data-error-container]')

      if (errorContainer?.nextSibling) {
        this.form.insertBefore(container, errorContainer.nextSibling)
      } else if (this.form.firstChild) {
        this.form.insertBefore(container, this.form.firstChild)
      } else {
        this.form.append(container)
      }

      this.successContainer = container
      return
    }

    // Fallback container
    const container = document.createElement('div')
    container.dataset.errorContainer = ''
    container.setAttribute('hidden', '')

    container.innerHTML = `<div><div data-error-message></div></div>`

    if (this.form.firstChild) {
      this.form.insertBefore(container, this.form.firstChild)
    } else {
      this.form.append(container)
    }

    this.errorContainer = container
  }

  private showError(message: string): void {
    if (!message) return

    this.ensureErrorContainer()

    if (!this.errorContainer) return

    const messageNode = this.errorContainer.querySelector<HTMLElement>(
      '[data-error-message]'
    )

    if (messageNode) {
      messageNode.textContent = message
    } else {
      this.errorContainer.textContent = message
    }

    this.errorContainer.removeAttribute('hidden')
    this.errorContainer.classList.remove('hidden')

    this.errorContainer.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest'
    })

    if (this.errorContainer.tabIndex >= 0) {
      this.errorContainer.focus()
    }

    this.config.onError?.(message)
  }

  private hideError(): void {
    if (!this.errorContainer) return

    this.errorContainer.setAttribute('hidden', '')
    this.errorContainer.classList.add('hidden')
    const messageEl = this.errorContainer.querySelector('[data-error-message]')
    messageEl
      ? (messageEl.textContent = '')
      : (this.errorContainer.textContent = '')
  }

  private ensureSuccessContainer(): void {
    if (!this.form) return

    if (this.successContainer) {
      return
    }

    // Try to find existing container
    const existingContainer = this.form?.querySelector<HTMLElement>(
      '[data-success-container]'
    )

    if (existingContainer) {
      this.successContainer = existingContainer
      return
    }

    // Try template
    const template = this.form.querySelector<HTMLTemplateElement>(
      'template[data-success-template]'
    )

    if (template?.content?.firstElementChild) {
      const container = template.content.firstElementChild.cloneNode(
        true
      ) as HTMLElement

      const errorContainer = this.form.querySelector('[data-error-container]')

      if (errorContainer?.nextSibling) {
        this.form.insertBefore(container, errorContainer.nextSibling)
      } else if (this.form.firstChild) {
        this.form.insertBefore(container, this.form.firstChild)
      } else {
        this.form.append(container)
      }

      this.successContainer = container
      return
    }

    // Fallback container
    const container = document.createElement('div')
    container.dataset.successContainer = ''
    container.setAttribute('hidden', '')

    container.innerHTML = `<div><div data-success-message></div></div>`

    if (this.form.firstChild) {
      this.form.insertBefore(container, this.form.firstChild)
    } else {
      this.form.append(container)
    }

    this.successContainer = container
  }

  private showSuccess(message: string): void {
    if (!message) return

    this.ensureSuccessContainer()

    if (!this.successContainer) return

    const messageNode = this.successContainer.querySelector<HTMLElement>(
      '[data-success-message]'
    )

    if (messageNode) {
      messageNode.textContent = message
    } else {
      this.successContainer.textContent = message
    }

    this.successContainer.removeAttribute('hidden')
    this.successContainer.classList.remove('hidden')

    this.successContainer.dataset.displayMode =
      this.config.successDisplay ?? 'banner'

    if (this.successContainer.tabIndex >= 0) {
      this.successContainer.focus()
    }

    if (this.config.successDisplay === 'replace' && this.formBody) {
      this.formBody.setAttribute('hidden', '')
      this.formBody.classList.add('hidden')
      this.formBody.style.display = 'none'
    }
  }

  private setLoadingState(isSubmitting: boolean): void {
    this.isSubmitting = isSubmitting

    if (!this.submitButton) return
    this.submitButton.disabled = isSubmitting

    if (isSubmitting) {
      this.submitButton.dataset.originalText =
        this.submitButton.textContent ?? ''
      this.submitButton.textContent = '...'

      this.submitButton.classList.add('is-disabled')
    } else {
      const text = this.submitButton.dataset.originalText
      if (text) {
        this.submitButton.textContent = text
        delete this.submitButton.dataset.originalText
        this.submitButton.classList.remove('is-disabled')
      }
    }

    this.form!.querySelectorAll('input, textarea, select').forEach(el => {
      isSubmitting
        ? (el.setAttribute('disabled', ''), el.classList.add('opacity-50'))
        : (el.removeAttribute('disabled'), el.classList.remove('opacity-50'))
    })
  }

  private handleSubmit = async (e: SubmitEvent): Promise<void> => {
    e.preventDefault()
    if (this.isSubmitting) return

    try {
      this.hideError()
      this.setLoadingState(true)

      let token: string

      if (
        this.config.captcha?.enabled &&
        this.config.captcha.siteKey &&
        this.config.captcha.action
      ) {
        token = await getCaptchaToken(
          this.config.captcha.siteKey,
          this.config.captcha.action
        )
        const captchaTonkenInput = this.form!.querySelector<HTMLInputElement>(
          `input[name="${captchaTokenField}"]`
        )
        if (captchaTonkenInput) {
          captchaTonkenInput.value = token
        }
      }

      const data: Record<string, any> = {}

      this.form!.querySelectorAll<HTMLFormElement>(
        'input, select, textarea'
      ).forEach(field => {
        const fieldName = field.name

        if (!fieldName) {
          console.error(`Field name is not defined for field: ${field}`)
          return
        }

        if (field.type === 'checkbox') {
          data[fieldName] = field.checked ? 'on' : undefined
        } else if (field.type === 'radio') {
          field.checked && (data[fieldName] = field.value)
        } else data[fieldName] = field.value

        if (this.config.captcha?.enabled && token) {
          data[captchaTokenField] = token
          data[captchaActionField] = this.config.captcha.action
        }
      })

      if (data.terms !== 'on') {
        delete data.terms
      }

      const formData = new FormData()

      for (const [key, value] of Object.entries(data)) {
        if (!value) continue

        if (value instanceof File) {
          formData.append(key, value)
        } else {
          formData.append(key, String(value))
        }
      }

      const res = await this.config.action!(formData)

      if (res.error) {
        let errorMessage =
          res.error.message ?? 'An error occurred during submission.'

        if (isZodError(errorMessage)) {
          errorMessage = getUserFriendlyMessage(errorMessage)
        }

        this.showError(errorMessage)
        if (!this.config.preserveFormOnError) {
          this.form?.reset()
        }
      } else {
        const { successDisplay, defaultSuccessMessage, onSuccess, onConfirm } =
          this.config

        const messageFromServer = res.data?.message

        const message =
          successDisplay === 'replace' && defaultSuccessMessage
            ? defaultSuccessMessage
            : (messageFromServer ?? defaultSuccessMessage)

        if (onSuccess) {
          await onSuccess(res.data)
          return
        }

        if (successDisplay === 'replace') {
          this.showSuccess(message)
          return
        }

        if (onConfirm) {
          onConfirm()
          return
        }

        this.showSuccess(message)
        this.form?.reset()
      }
    } catch (err) {
      console.error('Form submission failed:', err)
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred. Please try again.'
      this.showError(errorMessage)
    } finally {
      this.setLoadingState(false)
    }
  }

  reset(): void {
    if (!this.form) return
    this.form.reset()
    this.hideError()

    if (this.formBody) {
      this.formBody.removeAttribute('hidden')
      this.formBody.classList.remove('hidden')
      this.formBody.style.display = ''
    }

    if (this.successContainer) {
      this.successContainer.setAttribute('hidden', '')
      this.successContainer.classList.add('hidden')

      const messageEl = this.successContainer.querySelector(
        '[data-success-message]'
      )
      messageEl
        ? (messageEl.textContent = '')
        : (this.successContainer.textContent = '')
    }
  }
}
