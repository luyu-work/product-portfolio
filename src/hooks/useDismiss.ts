import { useEffect, useEffectEvent, type RefObject } from 'react'
import { listen } from '../lib/dom'

export function useDismiss(open: boolean, root: RefObject<HTMLElement | null>, close: () => void) {
  const dismiss = useEffectEvent(close)

  useEffect(() => {
    if (!open) return
    return listen(document, {
      pointerdown: (event: PointerEvent) => {
        if (!root.current?.contains(event.target as Node)) dismiss()
      },
      keydown: (event: KeyboardEvent) => {
        if (event.key !== 'Escape') return
        dismiss()
        root.current?.querySelector('button')?.focus()
      },
    })
  }, [open, root])
}
