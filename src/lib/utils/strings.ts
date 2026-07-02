export function toKebabCase(str: string): string {
  if (typeof str !== 'string' || !str) return ''

  return str
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
}

export function toDash(str: string): string {
  return str
    .split(/(?=[A-Z])/)
    .join('-')
    .toLowerCase()
}

export function simpleHash(str: string): string {
  let hash = 0

  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }

  return (hash >>> 0).toString(16)
}

// export { simpleHash as h, toKebabCase as t };
