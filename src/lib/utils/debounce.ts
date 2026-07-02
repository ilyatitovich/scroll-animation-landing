type DebounceOptions = {
  signal?: AbortSignal
  edges?: Array<'leading' | 'trailing'>
}

type DebouncedFunction<T extends (...args: any[]) => any> = {
  (...args: Parameters<T>): void
  cancel: () => void
  flush: () => void
  schedule: () => void
}

export function debounce<T extends (...args: any[]) => any>(
  fn: T,
  delay: number,
  options: DebounceOptions = {}
): DebouncedFunction<T> {
  const { signal, edges } = options

  const shouldCallLeading = edges?.includes('leading') ?? false
  const shouldCallTrailing = edges?.includes('trailing') ?? true

  let timerId: ReturnType<typeof setTimeout> | null = null
  let lastArgs: Parameters<T> | null = null
  let lastThis: any

  function invoke() {
    if (lastArgs) {
      fn.apply(lastThis, lastArgs)
      lastArgs = null
      lastThis = undefined
    }
  }

  function reset() {
    if (timerId) {
      clearTimeout(timerId)
      timerId = null
    }

    lastArgs = null
    lastThis = undefined
  }

  function handleTimerEnd() {
    if (shouldCallTrailing) {
      invoke()
    }

    reset()
  }

  function schedule() {
    if (timerId) {
      clearTimeout(timerId)
    }

    timerId = setTimeout(() => {
      timerId = null
      handleTimerEnd()
    }, delay)
  }

  function debounced(this: any, ...args: Parameters<T>) {
    if (signal?.aborted) return

    lastArgs = args
    lastThis = this

    const isFirstCallInCycle = timerId === null

    schedule()

    if (shouldCallLeading && isFirstCallInCycle) {
      invoke()
    }
  }

  debounced.cancel = reset

  debounced.flush = () => {
    invoke()
  }

  debounced.schedule = schedule

  if (signal) {
    signal.addEventListener('abort', reset, { once: true })
  }

  return debounced as DebouncedFunction<T>
}
