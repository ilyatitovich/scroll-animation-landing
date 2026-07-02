import { map } from 'nanostores'
import { debounce } from '../utils'

export const $screen = map({
  width: window.innerWidth,
  height: window.innerHeight,
  dpr: window.devicePixelRatio ?? 1,
  ratio: window.innerWidth / window.innerHeight
})

const updateScreen = () => {
  const width = window.innerWidth
  const height = window.innerHeight
  const dpr = window.devicePixelRatio ?? 1
  const ratio = width / height
  $screen.set({ width, height, dpr, ratio })
}

window.addEventListener('resize', debounce(updateScreen, 200))
