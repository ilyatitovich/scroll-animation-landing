export function addDelegatedListener(
  element: EventTarget,
  eventType: string,
  selector: string,
  handler: (event: Event) => void,
  options: AddEventListenerOptions | boolean = {}
): AbortController {
  const listenerOptions: AddEventListenerOptions =
    typeof options === 'boolean' ? { capture: options } : { ...options }

  const controller = new AbortController()

  if (!listenerOptions.signal) {
    listenerOptions.signal = controller.signal
  }

  const wrappedHandler = (event: Event) => {
    const target = event.target
    if (target instanceof Element && target.matches(selector)) {
      handler(event)
    }
  }

  element.addEventListener(eventType, wrappedHandler, listenerOptions)

  return controller
}
