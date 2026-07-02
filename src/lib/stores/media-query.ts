import { fromMediaQuery } from '@nanostores/media-query'

export const $reducedMotion = fromMediaQuery('(prefers-reduced-motion: reduce)')

export const breakpoints = {
  '2xs': 340,
  'xs': 500,
  'sm': 700,
  'md': 1000,
  'lg': 1200,
  'xl': 1400,
  '2xl': 1600,
  '3xl': 1800,
  '4xl': 2000,
  '5xl': 2400
}

export const mediaStores: Record<string, ReturnType<typeof fromMediaQuery>> = {}

for (const [key, value] of Object.entries(breakpoints)) {
  mediaStores[key] = fromMediaQuery(`(max-width: ${value}px)`)
}

export const isMedia = (size: keyof typeof breakpoints) =>
  mediaStores[size].get()
