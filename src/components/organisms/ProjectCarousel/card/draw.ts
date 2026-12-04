import type { Area, CardLayout } from './layout'
import { mixColor } from './color'

export type Colors = { surface: string; border: string; borderHover: string }
export type Media = { base: HTMLCanvasElement; overlay: ImageBitmap | null; zoom: number }

function roundedPath(context: CanvasRenderingContext2D, { x, y, w, h }: Area, radius: number) {
  context.beginPath()
  context.roundRect(x, y, w, h, radius)
}

export function drawShell(context: CanvasRenderingContext2D, { outer, borderWidth, cardRadius }: CardLayout, colors: Colors, hover: number) {
  context.fillStyle = colors.surface
  roundedPath(context, outer, cardRadius)
  context.fill()
  if (borderWidth <= 0) return
  context.fillStyle = mixColor(colors.border, colors.borderHover, hover)
  roundedPath(context, outer, cardRadius)
  context.roundRect(outer.x + borderWidth, outer.y + borderWidth, outer.w - borderWidth * 2, outer.h - borderWidth * 2, Math.max(cardRadius - borderWidth, 0))
  context.fill('evenodd')
}

function drawPicture(context: CanvasRenderingContext2D, image: HTMLImageElement, area: Area, { base, zoom }: Media, hover: number) {
  if (image.naturalWidth === 0) return
  const scale = Math.max(area.w / image.naturalWidth, area.h / image.naturalHeight) * (1 + (zoom - 1) * hover)
  const width = image.naturalWidth * scale
  const height = image.naturalHeight * scale
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = hover > 0 && hover < 1 ? 'low' : 'high'
  context.drawImage(base, area.x + (area.w - width) / 2, area.y + (area.h - height) / 2, width, height)
}

function drawOverlay(context: CanvasRenderingContext2D, { frame, ui }: CardLayout, top: number, overlay: ImageBitmap | null) {
  if (!ui) return
  const area = { ...ui.area, y: top + ui.area.y - frame.y }
  context.imageSmoothingEnabled = !overlay
  context.imageSmoothingQuality = 'high'
  context.save()
  if (ui.radius > 0) {
    roundedPath(context, area, ui.radius)
    context.clip()
  }
  context.drawImage(overlay ?? ui.image, area.x, area.y, area.w, area.h)
  context.restore()
}

export function drawMedia(context: CanvasRenderingContext2D, layout: CardLayout, surface: string, media: Media, hover: number) {
  const { frame, rowHeight, pad, imageRadius, image } = layout
  const shift = Math.round((rowHeight - pad) * hover)
  const area = { ...frame, y: frame.y + shift, h: frame.h - shift }
  context.save()
  roundedPath(context, area, imageRadius)
  context.clip()
  context.fillStyle = surface
  context.fillRect(area.x, area.y, area.w, area.h)
  drawPicture(context, image, area, media, hover)
  drawOverlay(context, layout, area.y, media.overlay)
  context.restore()
}
