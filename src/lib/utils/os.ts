type OSName =
  | 'ios'
  | 'android'
  | 'windows'
  | 'macos'
  | 'linux'
  | 'windows-phone'
  | 'unknown'

type OSInfo = {
  name: OSName
  isIOS: boolean
  isAndroid: boolean
  isWindows: boolean
  isMac: boolean
  isLinux: boolean
  isWindowsPhone: boolean
  isMobile: boolean
}

function detectOS(): OSInfo {
  if (typeof window === 'undefined') {
    return {
      name: 'unknown',
      isIOS: false,
      isAndroid: false,
      isWindows: false,
      isMac: false,
      isLinux: false,
      isWindowsPhone: false,
      isMobile: false
    }
  }

  const ua = navigator.userAgent

  const isIPhone = /iPhone/i.test(ua)
  const isIPad = /iPad/i.test(ua)
  const isIOS = isIPhone || isIPad

  const isAndroidMobile = /\bAndroid(?:.+)Mobile\b/i.test(ua)
  const isAndroid = /Android/i.test(ua)

  const isWindowsPhone = /Windows Phone/i.test(ua)
  const isWindows = /Windows NT/i.test(ua)

  const isMac = /Macintosh|Mac OS X/i.test(ua)
  const isLinux = /Linux/i.test(ua) && !isAndroid

  const isMobile = isIOS || isAndroidMobile || isWindowsPhone

  let name: OSName = 'unknown'

  if (isWindowsPhone) name = 'windows-phone'
  else if (isIOS) name = 'ios'
  else if (isAndroid) name = 'android'
  else if (isWindows) name = 'windows'
  else if (isMac) name = 'macos'
  else if (isLinux) name = 'linux'

  return {
    name,
    isIOS,
    isAndroid,
    isWindows,
    isMac,
    isLinux,
    isWindowsPhone,
    isMobile
  }
}

export const os = Object.freeze(detectOS())
