import { captchaActionField, captchaTokenField } from './recaptcha'

const FIELD_NAMES: Record<string, string> = {
  email: 'Email address',
  terms: 'Terms of service',
  name: 'Name',
  message: 'Message',
  phone: 'Phone number',
  [captchaTokenField]: 'Security verification',
  [captchaActionField]: 'Security verification'
}

const isRequiredField = (field: string) =>
  field === 'email' || field === 'name' || field === 'terms'

const ERROR_FORMATTERS: Record<string, (field: string, ctx: any) => string> = {
  invalid_type: field => `${field} is required`,

  invalid_string: (field, { validation }) =>
    validation === 'email'
      ? 'Please enter a valid email address'
      : `Please enter a valid ${field.toLowerCase()}`,

  too_small: (field, { minimum = 1 }) =>
    isRequiredField(field)
      ? `${field} is required`
      : `${field} must be at least ${minimum} characters`,

  too_big: (field, { maximum = 100 }) =>
    `${field} must be less than ${maximum} characters`,

  invalid_enum_value: field => `Please select a valid ${field.toLowerCase()}`,

  custom: (field, { message }) => message || `Invalid ${field.toLowerCase()}`
}

function getFieldName(path: string[]): string {
  const last = path.at(-1)
  if (!last) return 'Field'

  return FIELD_NAMES[last] ?? capitalize(last)
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function formatZodIssue(issue: {
  code: string
  path: string[]
  message?: string
  expected?: string
  received?: unknown
  [key: string]: any
}): string {
  const fieldName = getFieldName(issue.path)
  const formatter = ERROR_FORMATTERS[issue.code]

  return formatter
    ? formatter(fieldName, issue)
    : (issue.message ?? `Invalid value for ${fieldName}`)
}

function parseZodErrorMessage(rawMessage: string): string[] {
  try {
    const match = rawMessage.match(/\[(.*)\]/s)
    if (!match) return [rawMessage]

    const jsonPart = `[${match[1]}]`
    const issues = JSON.parse(jsonPart) as Array<any>

    return issues.map(formatZodIssue)
  } catch {
    return [rawMessage]
  }
}

export function getUserFriendlyMessage(rawErrorMessage: string): string {
  const errors = parseZodErrorMessage(rawErrorMessage)
  return errors[0] ?? 'Please check your form and try again'
}

export function isZodError(message: string): boolean {
  return message.includes('Failed to validate:') || message.includes('"code"')
}
