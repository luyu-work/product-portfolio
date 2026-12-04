import { listen } from '../../../lib/dom'

function cycleFocus(root: HTMLElement, step: number) {
  const focusable = [...root.querySelectorAll<HTMLElement>('button, input')]
  const index = focusable.indexOf(document.activeElement as HTMLElement)
  focusable[(index + step + focusable.length) % focusable.length]?.focus()
}

export const attachKeyboard = (root: HTMLElement, close: () => void) =>
  listen(window, {
    keydown: (event: KeyboardEvent) => {
      if (document.fullscreenElement) return
      if (event.key === 'Escape') close()
      if (event.key !== 'Tab') return
      event.preventDefault()
      cycleFocus(root, event.shiftKey ? -1 : 1)
    },
  })
