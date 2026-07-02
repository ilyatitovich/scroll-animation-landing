export function toNumber(value: unknown, defaultValue: number): number {
  if (typeof value === 'number') return value
  if (typeof value === 'string') {
    const num = Number(value.trim())
    return Number.isNaN(num) ? defaultValue : num
  }
  return defaultValue
}
