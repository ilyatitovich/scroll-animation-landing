type SwupHistoryState = {
  url: string
  random: number
  source: 'swup'
  [key: string]: unknown
}

function getCurrentPath(options: { includeHash?: boolean } = {}): string {
  const { includeHash = true } = options
  return (
    window.location.pathname +
    window.location.search +
    (includeHash ? window.location.hash : '')
  )
}

export function replaceHistoryState(
  url?: string | null,
  extraState: Record<string, unknown> = {}
): void {
  const finalUrl = url ?? getCurrentPath({ includeHash: true })

  const state: SwupHistoryState = {
    ...(window.history.state as SwupHistoryState | undefined),
    url: finalUrl,
    random: Math.random(),
    source: 'swup',
    ...extraState
  }

  window.history.replaceState(state, '', finalUrl)
}

export function isHome(path: string): boolean {
  return path === '/' || /^\/[a-z]{2}\/?$/.test(path)
}

const protocolRegx = /^https?:\/\//i

function isHttpProtocol(url: string): boolean {
  return protocolRegx.test(url)
}

export function isOutboundURL(url: string): boolean {
  if (!isHttpProtocol(url)) return false

  try {
    const u = new URL(url)
    const currentURL = getCurrentURL()
    return !(currentURL && u.host === currentURL.host)
  } catch {
    return false
  }
}

let urlObject: URL | null

function getCurrentURL(): URL | null {
  return (
    urlObject !== undefined ||
      (urlObject =
        getURL('https://aupalevodka.com') ??
        (typeof window === 'undefined'
          ? null
          : getURL(window.location.origin))),
    urlObject
  )
}

function getURL(url: string): URL | null {
  if (!url) return null
  try {
    return new URL(url)
  } catch {
    return null
  }
}

export function sanitizeUrl(url: string): string {
  return url.replace(/^\/+/, '')
}
