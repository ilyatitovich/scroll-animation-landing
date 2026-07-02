import { isSSR } from './ssr'

export const isIpad = (nav = navigator): boolean => {
  if (isSSR) return false
  const platform = nav.userAgentData?.platform ?? nav.platform
  return (
    (platform === 'macOS' || platform === 'MacIntel') &&
    nav.maxTouchPoints > 1 &&
    !(window as any).MSStream
  )
}

const reIPhone = /iPhone/i
const reIPad = /iPad/i
const reAndroidMobile = /\bAndroid(?:.+)Mobile\b/i
const reAndroid = /Android/i
const reWindowsPhone = /Windows Phone/i
const reWindowsARM = /\bWindows(?:.+)ARM\b/i

type DeviceData = {
  phone: boolean
  tablet: boolean
  mobile: boolean
  apple: boolean
  android: boolean
  windows: boolean
}

function detectDevice(): DeviceData {
  let deviceInfo = { userAgent: '', platform: '', maxTouchPoints: 0 }

  if (typeof navigator !== 'undefined') {
    const platform = navigator.userAgentData?.platform || ''
    deviceInfo = {
      userAgent: navigator.userAgent,
      platform,
      maxTouchPoints: navigator.maxTouchPoints || 0
    }
  }

  let ua = deviceInfo.userAgent

  if (ua.includes('[FBAN')) ua = ua.split('[FBAN')[0]
  if (ua.includes('Twitter')) ua = ua.split('Twitter')[0]

  const matches = (regex: RegExp) => regex.test(ua)

  const isIPhoneDevice = matches(reIPhone) && !matches(reWindowsPhone)
  const isIPadDevice =
    !isIPhoneDevice && (matches(reIPad) || isIpad()) && !matches(reWindowsPhone)
  const isApple = isIPhoneDevice || isIPadDevice

  const isAndroidMobileDevice =
    !matches(reWindowsPhone) && matches(reAndroidMobile)
  const isAndroidDevice =
    !matches(reWindowsPhone) && !isAndroidMobileDevice && matches(reAndroid)
  const isAndroid =
    isAndroidMobileDevice || isAndroidDevice || matches(/\bokhttp\b/i)

  const isWindowsPhoneDevice = matches(reWindowsPhone)
  const isWindowsARMDevice = matches(reWindowsARM)
  const isWindows = isWindowsPhoneDevice || isWindowsARMDevice

  return {
    phone: isIPhoneDevice || isAndroidMobileDevice || isWindowsPhoneDevice,
    tablet: isIPadDevice || isAndroidDevice || isWindowsARMDevice,
    mobile: isApple || isAndroid || isWindows,
    apple: isApple,
    android: isAndroid,
    windows: isWindows
  }
}

const deviceData = detectDevice()

const isTouchDevice = (): boolean => {
  if (isSSR) return false
  return 'ontouchstart' in window || navigator.maxTouchPoints > 0
}

const isStandalone = (): boolean => {
  if (isSSR) return false
  return window.matchMedia('(display-mode: standalone)').matches
}

export const device = {
  isDesktop: !deviceData.mobile,
  isMobile: deviceData.mobile,
  isPhone: deviceData.phone,
  isTablet: deviceData.tablet,
  isApple: deviceData.apple,
  isAndroid: deviceData.android,
  isWindows: deviceData.windows,
  isTouchDevice: isTouchDevice(),
  isStandalone: isStandalone()
}
