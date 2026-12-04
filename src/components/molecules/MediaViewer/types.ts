import type { Box, Crop, Frame, Size, Zoom } from './geometry'

export type ViewerElements = { layer: HTMLElement; overlay: HTMLElement; stage: HTMLElement; image: HTMLElement; close: HTMLElement; expand?: HTMLElement | null; controls?: HTMLElement | null; proxy?: HTMLElement | null }

export type ViewerHooks = {
  onFlight?: () => void
  onReveal?: (done: () => void) => void
  onOpened?: () => void
  onClosing?: () => Promise<void> | void
}

export type ViewerOptions = ViewerHooks & {
  source: HTMLElement
  natural: Size
  crop?: Crop
  dim: boolean
  rounded: boolean
  settling: string
  onClosed: () => void
}

export type ViewState = { frame: Frame; box: Box; zoom: Zoom; drag: number; closing: boolean }
