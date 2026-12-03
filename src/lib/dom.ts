type Handlers = Record<string, (event: never) => void>

export function listen(target: EventTarget, handlers: Handlers, options?: AddEventListenerOptions) {
  const entries = Object.entries(handlers) as [string, EventListener][]
  entries.forEach(([type, handler]) => target.addEventListener(type, handler, options))
  return () => entries.forEach(([type, handler]) => target.removeEventListener(type, handler, options))
}

export const whenShown = (element: Element) =>
  new Promise<void>((resolve) => {
    if (element.clientWidth) return resolve()
    const observer = new ResizeObserver(() => {
      if (!element.clientWidth) return
      observer.disconnect()
      resolve()
    })
    observer.observe(element)
  })

export const combine =
  (...cleanups: (() => void)[]) =>
  () =>
    cleanups.forEach((cleanup) => cleanup())
