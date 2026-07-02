import {
  createFocusTrap,
  type FocusTrap,
  type FocusTrapTabbableOptions
} from 'focus-trap'

type WaitForVisibilityOptions = {
  waitForVisibility?: boolean
  checkVisibility?: (el: HTMLElement) => boolean
}

type Options = FocusTrapTabbableOptions &
  WaitForVisibilityOptions & {
    escapeDeactivates?: boolean
    clickOutsideDeactivates?: boolean
    onActivate?: () => void
    onPostActivate?: () => void
    onDeactivate?: () => void
    onPostDeactivate?: () => void
  }

export class FocusTrapController {
  instance: FocusTrap | null = null
  active = false
  container: HTMLElement | null = null

  constructor(container: HTMLElement, opts: Options = {}) {
    this.container = container
    const waitForVisibility = opts.waitForVisibility ?? true
    const checkVisibility = opts.checkVisibility ?? this.isVisible

    this.instance = createFocusTrap(container, {
      ...opts,
      checkCanFocusTrap: async (containers: any[]) =>
        await this.waitForContainersToBeFocusable(containers, {
          waitForVisibility,
          checkVisibility
        }),

      onActivate: () => {
        this.active = true
        opts.onActivate?.()
      },
      onDeactivate: () => {
        this.active = false
        opts.onDeactivate?.()
      }
    })
  }

  activate(): void {
    if (!this.active) {
      this.instance?.activate()
    }
  }

  deactivate(): void {
    if (this.active) {
      this.instance?.deactivate()
    }
  }

  toggle(force?: boolean): void {
    if (force === undefined) {
      this.active ? this.deactivate() : this.activate()
      return
    }

    if (force === true) {
      this.activate()
    } else if (force === false) {
      this.deactivate()
    } else {
      throw new Error(
        `FocusTrapController.toggle: expected boolean or undefined, got ${typeof force}`
      )
    }
  }

  destroy(): void {
    this.deactivate()
    this.instance = null
  }

  private isVisible(element: HTMLElement): boolean {
    return getComputedStyle(element).visibility !== 'hidden'
  }

  private async waitForContainersToBeFocusable(
    containers: HTMLElement[],
    options: WaitForVisibilityOptions = {}
  ): Promise<void> {
    const { waitForVisibility = true, checkVisibility = this.isVisible } =
      options

    if (!waitForVisibility) {
      return
    }

    await Promise.all(
      containers.map(container =>
        this.waitForVisibilityObserver(container, checkVisibility)
      )
    )
  }

  private async waitForVisibilityObserver(
    element: HTMLElement,
    check: (el: HTMLElement) => boolean
  ): Promise<void> {
    if (check(element)) return

    return new Promise(resolve => {
      const mo = new MutationObserver(() => {
        if (check(element)) {
          mo.disconnect()
          ro.disconnect()
          resolve()
        }
      })

      const ro = new ResizeObserver(() => {
        if (check(element)) {
          mo.disconnect()
          ro.disconnect()
          resolve()
        }
      })

      mo.observe(document.body, { childList: true, subtree: true })
      ro.observe(element)
    })
  }
}
