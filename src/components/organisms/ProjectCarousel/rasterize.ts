import arrowSvg from '../../../assets/icons/arrow-up-right.svg?raw'
import { readText as readColor, readToken as readNumber } from '../../../lib/tokens'

type Run = { text: string; left: number; top: number; font: string; size: number; weight: string; color: string; spacing: number }

function collectRuns(root: HTMLElement, skip: HTMLElement | null): Run[] {
  const box = root.getBoundingClientRect()
  const runs: Run[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? ''
    const parent = node.parentElement
    if (!parent || !text.trim() || skip?.contains(parent)) continue
    const style = getComputedStyle(parent)
    const make = (from: number, to: number, left: number, top: number): Run => ({
      text: text.slice(from, to).replace(/\s+$/, ''),
      left: left - box.left,
      top: top - box.top,
      font: style.fontFamily,
      size: parseFloat(style.fontSize),
      weight: style.fontWeight,
      color: style.color,
      spacing: style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing),
    })

    let start = -1
    let lineTop = 0
    let lineLeft = 0
    for (let i = 0; i < text.length; i++) {
      range.setStart(node, i)
      range.setEnd(node, i + 1)
      const rect = range.getClientRects()[0]
      if (!rect || rect.width === 0) continue
      if (start < 0) {
        start = i
        lineTop = rect.top
        lineLeft = rect.left
      } else if (Math.abs(rect.top - lineTop) > LINE_TOLERANCE) {
        runs.push(make(start, i, lineLeft, lineTop))
        start = i
        lineTop = rect.top
        lineLeft = rect.left
      }
    }
    if (start >= 0) runs.push(make(start, text.length, lineLeft, lineTop))
  }
  return runs
}

export function decodeImages(elements: HTMLElement[]) {
  const images = elements.flatMap((element) => Array.from(element.querySelectorAll('img')))
  return Promise.all(images.map((image) => image.decode().catch(() => undefined)))
}

type Rgba = { r: number; g: number; b: number; a: number }

function parseHex(value: string): Rgba | null {
  const match = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value)
  if (!match) return null
  const n = parseInt(match[1], 16)
  return { r: n >> 16, g: (n >> 8) & 255, b: n & 255, a: match[2] ? parseInt(match[2], 16) / 255 : 1 }
}

function mix(from: string, to: string, t: number) {
  const a = parseHex(from)
  const b = parseHex(to)
  if (t <= 0 || !a || !b) return from
  if (t >= 1) return to
  const lerp = (x: number, y: number) => x + (y - x) * t
  return `rgba(${lerp(a.r, b.r)}, ${lerp(a.g, b.g)}, ${lerp(a.b, b.b)}, ${lerp(a.a, b.a)})`
}

const LINE_TOLERANCE = 2
const ARROW = (() => {
  const svg = new DOMParser().parseFromString(arrowSvg, 'image/svg+xml').documentElement as unknown as SVGSVGElement
  const path = svg.querySelector('path')
  return {
    path: new Path2D(path?.getAttribute('d') ?? ''),
    grid: svg.viewBox.baseVal.width,
  }
})()
const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1)
const easeOut = (t: number) => 1 - (1 - t) ** 4

export type CardState = { hover: number; reveal: number }

export type CardPainter = {
  canvas: HTMLCanvasElement
  revealDuration: number
  paint: (state: CardState) => void
}

type Action = {
  letters: { char: string; x: number }[]
  font: string
  color: string
  baseline: number
  icon: { x: number; middle: number; size: number; stroke: number }
  step: number
  letterDuration: number
  distance: number
  duration: number
}

function readAction(context: CanvasRenderingContext2D, label: HTMLElement, outer: { x: number; w: number }, rowTop: number, row: number, ratio: number): Action {
  const text = label.textContent?.trim() ?? ''
  const textBox = label.firstElementChild as HTMLElement
  const style = getComputedStyle(textBox.firstElementChild as HTMLElement)
  const gap = parseFloat(getComputedStyle(label).columnGap) * ratio
  const iconBox = label.lastElementChild as HTMLElement
  const size = iconBox.getBoundingClientRect().width * ratio
  const stroke = parseFloat(getComputedStyle(iconBox).getPropertyValue('--icon-stroke')) || 1
  const font = `${style.fontWeight} ${parseFloat(style.fontSize) * ratio}px ${style.fontFamily}`
  context.font = font
  context.letterSpacing = '0px'
  const metrics = context.measureText(text)
  const left = outer.x + (outer.w - (metrics.width + gap + size)) / 2
  const middle = rowTop + row / 2
  const lift = (parseFloat(getComputedStyle(textBox).paddingBottom) * ratio) / 2
  const baseline = Math.round(middle - lift + (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2)
  const letters = [...text].map((char, index) => ({ char, x: left + context.measureText(text.slice(0, index)).width }))
  const step = readNumber('--step-action-letter')
  const letterDuration = readNumber('--duration-type')
  return {
    letters,
    font,
    color: readColor('--color-text-card-action'),
    baseline,
    icon: { x: left + metrics.width + gap, middle, size, stroke },
    step,
    letterDuration,
    distance: readNumber('--type-distance') * ratio,
    duration: letters.length * step + letterDuration,
  }
}

function drawAction(context: CanvasRenderingContext2D, action: Action, reveal: number) {
  const { letters, font, color, baseline, icon, step, letterDuration, distance } = action
  const progress = (index: number) => easeOut(clamp01((reveal - index * step) / letterDuration))
  context.font = font
  context.letterSpacing = '0px'
  context.fillStyle = color
  context.save()
  letters.forEach(({ char, x }, index) => {
    const p = progress(index)
    if (p <= 0) return
    context.globalAlpha = p
    context.fillText(char, x, baseline + (1 - p) * distance)
  })

  const p = progress(letters.length)
  if (p > 0) {
    const unit = icon.size / ARROW.grid
    const y = icon.middle - icon.size / 2 + (1 - p) * distance
    context.globalAlpha = p
    context.strokeStyle = color
    context.lineWidth = icon.stroke
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.translate(icon.x, y)
    context.scale(unit, unit)
    context.stroke(ARROW.path)
  }
  context.restore()
}

async function resizeOffThread(image: HTMLImageElement, width: number, height: number) {
  try {
    const blob = await (await fetch(image.currentSrc)).blob()
    return await createImageBitmap(blob, { resizeWidth: width, resizeHeight: height, resizeQuality: 'high' })
  } catch {
    return null
  }
}

export async function createCardPainter(element: HTMLElement, ratio: number): Promise<CardPainter> {
  const box = element.getBoundingClientRect()
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(box.width * ratio)
  canvas.height = Math.round(box.height * ratio)
  const context = canvas.getContext('2d')
  if (!context) return { canvas, revealDuration: 0, paint: () => undefined }

  const article = element.firstElementChild as HTMLElement
  const image = article.querySelector('img:not([data-ui])') as HTMLImageElement
  const imageBox = image.parentElement as HTMLElement
  const ui = imageBox.querySelector<HTMLImageElement>('img[data-ui]')
  const label = article.querySelector<HTMLElement>('[data-action]')
  const articleStyle = getComputedStyle(article)
  const imageStyle = getComputedStyle(imageBox)

  const surface = readColor('--color-surface-card')
  const border = readColor('--color-border-card')
  const borderHover = readColor('--color-border-card-hover')
  const imageScaleHover = readNumber('--scale-hover-image') || 1
  const rowFull = Math.round(readNumber('--size-card-action') * ratio)
  const borderWidth = Math.round(parseFloat(articleStyle.borderTopWidth) * ratio) || 0
  const cardRadius = parseFloat(articleStyle.borderTopLeftRadius) * ratio
  const imageRadius = parseFloat(imageStyle.borderTopLeftRadius) * ratio

  const place = (target: HTMLElement) => {
    const rect = target.getBoundingClientRect()
    const x = Math.round((rect.left - box.left) * ratio)
    const y = Math.round((rect.top - box.top) * ratio)
    return { x, y, w: Math.round((rect.right - box.left) * ratio) - x, h: Math.round((rect.bottom - box.top) * ratio) - y }
  }
  const outer = place(article)
  const frame = place(imageBox)
  const runs = collectRuns(element, label)
  const rowTop = outer.y + borderWidth
  const pad = frame.y - rowTop
  const action = label ? readAction(context, label, outer, rowTop, rowFull, ratio) : null
  const uiBox = ui && ui.naturalWidth > 0 ? place(ui) : null
  const uiRadius = ui ? parseFloat(getComputedStyle(ui).borderTopLeftRadius) * ratio || 0 : 0
  const uiBitmap = ui && uiBox ? await resizeOffThread(ui, uiBox.w, uiBox.h) : null

  const base = document.createElement('canvas')
  const baseScale = image.naturalWidth > 0 ? Math.max(frame.w / image.naturalWidth, frame.h / image.naturalHeight) * imageScaleHover : 1
  base.width = Math.ceil(image.naturalWidth * baseScale)
  base.height = Math.ceil(image.naturalHeight * baseScale)
  const baseContext = base.getContext('2d')
  if (baseContext && image.naturalWidth > 0) {
    baseContext.imageSmoothingQuality = 'high'
    baseContext.drawImage(image, 0, 0, base.width, base.height)
  }

  const paint = ({ hover, reveal }: CardState) => {
    context.clearRect(0, 0, canvas.width, canvas.height)
    const fill = surface
    context.fillStyle = fill
    context.beginPath()
    context.roundRect(outer.x, outer.y, outer.w, outer.h, cardRadius)
    context.fill()

    if (borderWidth > 0) {
      context.fillStyle = mix(border, borderHover, hover)
      context.beginPath()
      context.roundRect(outer.x, outer.y, outer.w, outer.h, cardRadius)
      context.roundRect(outer.x + borderWidth, outer.y + borderWidth, outer.w - borderWidth * 2, outer.h - borderWidth * 2, Math.max(cardRadius - borderWidth, 0))
      context.fill('evenodd')
    }

    context.textRendering = 'geometricPrecision'
    context.textBaseline = 'alphabetic'
    if (action && hover > 0 && reveal > 0) drawAction(context, action, reveal)

    const shift = Math.round((rowFull - pad) * hover)
    const y = frame.y + shift
    const h = frame.h - shift
    context.save()
    context.beginPath()
    context.roundRect(frame.x, y, frame.w, h, imageRadius)
    context.clip()
    context.fillStyle = fill
    context.fillRect(frame.x, y, frame.w, h)
    if (image.naturalWidth > 0) {
      const scale = Math.max(frame.w / image.naturalWidth, h / image.naturalHeight) * (1 + (imageScaleHover - 1) * hover)
      const width = image.naturalWidth * scale
      const height = image.naturalHeight * scale
      const moving = hover > 0 && hover < 1
      context.imageSmoothingEnabled = true
      context.imageSmoothingQuality = moving ? 'low' : 'high'
      context.drawImage(moving ? base : image, frame.x + (frame.w - width) / 2, y + (h - height) / 2, width, height)
    }
    if (ui && uiBox) {
      context.imageSmoothingEnabled = !uiBitmap
      context.imageSmoothingQuality = 'high'
      const uiY = y + uiBox.y - frame.y
      if (uiRadius > 0) {
        context.save()
        context.beginPath()
        context.roundRect(uiBox.x, uiY, uiBox.w, uiBox.h, uiRadius)
        context.clip()
      }
      context.drawImage(uiBitmap ?? ui, uiBox.x, uiY, uiBox.w, uiBox.h)
      if (uiRadius > 0) context.restore()
    }
    context.restore()

    context.drawImage(textLayer, 0, 0)
  }

  const textLayer = document.createElement('canvas')
  textLayer.width = canvas.width
  textLayer.height = canvas.height
  const layerContext = textLayer.getContext('2d')
  if (layerContext) {
    layerContext.textRendering = 'geometricPrecision'
    layerContext.textBaseline = 'alphabetic'
    runs.forEach((run) => {
      layerContext.font = `${run.weight} ${run.size * ratio}px ${run.font}`
      layerContext.letterSpacing = `${run.spacing * ratio}px`
      layerContext.fillStyle = run.color
      const ascent = layerContext.measureText(run.text).fontBoundingBoxAscent
      layerContext.fillText(run.text, run.left * ratio, Math.round(run.top * ratio + 0.01) + Math.round(ascent))
    })
  }

  paint({ hover: 0, reveal: 0 })
  return { canvas, revealDuration: action?.duration ?? 0, paint }
}
