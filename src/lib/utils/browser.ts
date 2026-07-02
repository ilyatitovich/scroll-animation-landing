type BrowserName =
  | 'chrome'
  | 'firefox'
  | 'safari'
  | 'edge'
  | 'opera'
  | 'ios-chrome'
  | 'ios-safari'
  | 'unknown'

type BrowserInfo = {
  name: BrowserName
  isChrome: boolean
  isFirefox: boolean
  isSafari: boolean
  isEdge: boolean
  isOpera: boolean
  isIOS: boolean
}

function detectBrowser(): BrowserInfo {
  if (typeof window === 'undefined') {
    return {
      name: 'unknown',
      isChrome: false,
      isFirefox: false,
      isSafari: false,
      isEdge: false,
      isOpera: false,
      isIOS: false
    }
  }

  const ua = navigator.userAgent.toLowerCase()

  const isIOS = /iphone|ipad|ipod/.test(ua)

  const isEdge = /edg\//.test(ua)
  const isOpera = /opr\//.test(ua)
  const isFirefox = /firefox/.test(ua)

  const isChrome = /chrome|crios/.test(ua) && !isEdge && !isOpera && !isFirefox

  const isSafari =
    /safari/.test(ua) && !isChrome && !isEdge && !isOpera && !isFirefox

  let name: BrowserName = 'unknown'

  if (isIOS && /crios/.test(ua)) name = 'ios-chrome'
  else if (isIOS && isSafari) name = 'ios-safari'
  else if (isEdge) name = 'edge'
  else if (isOpera) name = 'opera'
  else if (isFirefox) name = 'firefox'
  else if (isChrome) name = 'chrome'
  else if (isSafari) name = 'safari'

  return {
    name,
    isChrome,
    isFirefox,
    isSafari,
    isEdge,
    isOpera,
    isIOS
  }
}

export const browser = Object.freeze(detectBrowser())
