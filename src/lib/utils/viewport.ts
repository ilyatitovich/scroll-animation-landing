import { isSSR } from './ssr'

const isCSSSupported = (() => {
  if (isSSR) return false
  if (!('CSS' in window) || !('supports' in window.CSS)) return false

  const properties = ['100svh', '100dvh', '100lvh']
  return properties.every(value => window.CSS.supports(`height: ${value}`))
})()

export const updateViewportUnits = () => {
  const rootStyle = document.documentElement.style

  const vw = document.body.clientWidth * 0.01
  rootStyle.setProperty('--vw', `${vw}px`)

  if (isCSSSupported) return

  const svh = document.documentElement.clientHeight * 0.01
  rootStyle.setProperty('--svh', `${svh}px`)

  const dvh = window.innerHeight * 0.01
  rootStyle.setProperty('--dvh', `${dvh}px`)

  if (document.body) {
    const tempDiv = document.createElement('div')
    tempDiv.style.width = '1px'
    tempDiv.style.height = '100vh'
    tempDiv.style.position = 'fixed'
    tempDiv.style.left = '0'
    tempDiv.style.top = '0'
    tempDiv.style.bottom = '0'
    tempDiv.style.visibility = 'hidden'

    document.body.appendChild(tempDiv)
    const lvh = tempDiv.clientHeight * 0.01
    rootStyle.setProperty('--lvh', `${lvh}px`)
    tempDiv.remove()
  }
}
