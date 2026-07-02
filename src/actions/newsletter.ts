import { ActionError, defineAction } from 'astro:actions'
import { z } from 'astro:schema'
import { captchaTokenField } from '@/lib/utils'

export default defineAction({
  accept: 'form',
  input: z.object({
    email: z
      .string({ invalid_type_error: 'Please, enter your email' })
      .email('Please, enter a valid email'),
    [captchaTokenField]: z.string().optional()
  }),
  handler: async (input, ctx) => {
    const token = input[captchaTokenField]

    if (token) {
      const verificationURL = 'https://www.google.com/recaptcha/api/siteverify'
      const secret = import.meta.env.RECAPTCHA_SECRET_KEY as string

      const response = await fetch(verificationURL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          secret,
          response: token,
          remoteip:
            ctx.request.headers.get('x-forwarded-for') ||
            ctx.request.headers.get('cf-connecting-ip') ||
            ''
        })
      })

      const data = await response.json()

      if (!data.success) {
        throw new ActionError({
          code: 'FORBIDDEN',
          message: 'reCAPTCHA verification failed'
        })
      }

      if (data.score < 0.4) {
        throw new ActionError({
          code: 'FORBIDDEN',
          message: 'Suspicious activity detected (low reCAPTCHA score)'
        })
      }
    }

    return { success: true }
  }
})
