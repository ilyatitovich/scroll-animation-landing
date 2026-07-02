import { debounce } from '../utils'
import type { AnimatedItemType } from './utils'

export class AnimatedItemsObserver {
  private type: AnimatedItemType
  private observer: MutationObserver | null = null
  private debouncedGather?: ReturnType<typeof debounce>
  private debounceDelay = 50

  constructor(type: AnimatedItemType, gatherFn: () => void) {
    this.type = type
    this.debouncedGather = debounce(gatherFn, this.debounceDelay)
    this.setupObserver()
  }

  private setupObserver(): void {
    this.destroy()

    this.observer = new MutationObserver(mutations => {
      if (!mutations.some(this.isTweenItemRelatedChange)) return
      this.debouncedGather?.()
    })

    this.observer.observe(document.body, { childList: true, subtree: true })
  }

  private isTweenItemRelatedChange = (mutation: MutationRecord): boolean => {
    if (mutation.type !== 'childList') return false

    return Array.from(mutation.addedNodes).some(node => {
      if (node.nodeType !== Node.ELEMENT_NODE) return false
      const el = node as Element

      if (this.type === 'block') {
        return (
          el.matches('[data-tweenblock], [data-tweenblock-wrapper]') ||
          !!el.querySelector('[data-tweenblock], [data-tweenblock-wrapper]')
        )
      }

      return (
        el.hasAttribute('data-tweentext') ||
        el.hasAttribute('data-tweentext-wrapper') ||
        el.hasAttribute('data-tweentext-split') ||
        !!el.querySelector(
          '[data-tweentext], [data-tweentext-wrapper], [data-tweentext-split]'
        )
      )
    })
  }

  private destroy(): void {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }
    this.debouncedGather?.cancel()
  }
}
