import { readText, readToken } from '../../../../lib/tokens'
import { drawAction, readAction } from './action'
import { createBase, resizeOffThread } from './assets'
import { drawMedia, drawShell } from './draw'
import { readLayout } from './layout'
import { createTextLayer, prepareText } from './textRuns'

export type CardState = { hover: number; reveal: number }

export type CardPainter = {
  canvas: HTMLCanvasElement
  revealDuration: number
  paint: (state: CardState) => void
  dispose: () => void
}

export async function createCardPainter(element: HTMLElement, ratio: number): Promise<CardPainter> {
  const layout = readLayout(element, ratio)
  const canvas = Object.assign(document.createElement('canvas'), layout.size)
  const context = canvas.getContext('2d')
  if (!context) return { canvas, revealDuration: 0, paint: () => undefined, dispose: () => undefined }

  const colors = { surface: readText('--color-surface-card'), border: readText('--color-border-card'), borderHover: readText('--color-border-card-hover') }
  const zoom = readToken('--scale-hover-image') || 1
  const textLayer = createTextLayer(element, layout.label, layout.size, ratio)
  const action = layout.label ? readAction(context, layout.label, layout, ratio) : null
  const media = { bitmap: await resizeOffThread(layout), base: createBase(layout, zoom), zoom }

  const paint = ({ hover, reveal }: CardState) => {
    context.clearRect(0, 0, canvas.width, canvas.height)
    drawShell(context, layout, colors, hover)
    prepareText(context)
    if (action && hover > 0 && reveal > 0) drawAction(context, action, reveal)
    drawMedia(context, layout, colors.surface, media, hover)
    context.drawImage(textLayer, 0, 0)
  }

  paint({ hover: 0, reveal: 0 })
  return { canvas, revealDuration: action?.duration ?? 0, paint, dispose: () => media.bitmap?.close() }
}
