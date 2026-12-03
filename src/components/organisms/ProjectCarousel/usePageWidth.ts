import { useSyncExternalStore } from 'react'
import { listen } from '../../../lib/dom'
import { readToken } from '../../../lib/tokens'
import { RESIZE_SETTLE_MS } from './config'

function subscribe(listener: () => void) {
  let timer = 0
  const unlisten = listen(window, {
    resize: () => {
      clearTimeout(timer)
      timer = window.setTimeout(listener, RESIZE_SETTLE_MS)
    },
  })
  return () => {
    clearTimeout(timer)
    unlisten()
  }
}

const readPageWidth = () => Math.min(readToken('--size-page-width'), document.documentElement.clientWidth - readToken('--space-gutter') * 2)

export const usePageWidth = () => useSyncExternalStore(subscribe, readPageWidth)
