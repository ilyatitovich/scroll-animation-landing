declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void
      execute: (siteKey: string, options: { action: string }) => Promise<string>
    }
  }
}

export const captchaTokenField = '__captcha-token'
export const captchaActionField = '__captcha-action'

export async function getCaptchaToken(
  siteKey: string,
  captchAction: string
): Promise<string> {
  if (typeof window === 'undefined' || !window.grecaptcha) {
    throw new Error('reCAPTCHA not loaded')
  }

  return window.grecaptcha.execute(siteKey, { action: captchAction })
}
