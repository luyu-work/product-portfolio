import type { CardLayout } from './layout'

export function createBase({ image, frame }: CardLayout, zoom: number) {
  const base = document.createElement('canvas')
  if (image.naturalWidth === 0) return base
  const scale = Math.max(frame.w / image.naturalWidth, frame.h / image.naturalHeight) * zoom
  base.width = Math.ceil(image.naturalWidth * scale)
  base.height = Math.ceil(image.naturalHeight * scale)
  const context = base.getContext('2d')
  if (!context) return base
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, base.width, base.height)
  return base
}

export async function resizeOffThread({ ui }: CardLayout) {
  if (!ui) return null
  try {
    const blob = await (await fetch(ui.image.currentSrc)).blob()
    return await createImageBitmap(blob, { resizeWidth: ui.area.w, resizeHeight: ui.area.h, resizeQuality: 'high' })
  } catch {
    return null
  }
}
