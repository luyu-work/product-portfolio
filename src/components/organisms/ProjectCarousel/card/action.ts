import { clamp } from '../../../../lib/math'
import { readText, readToken } from '../../../../lib/tokens'
import { ARROW } from './arrow'
import type { CardLayout } from './layout'

export type Action = ReturnType<typeof readAction>

const easeOut = (t: number) => 1 - (1 - t) ** 4

export function readAction(context: CanvasRenderingContext2D, label: HTMLElement, { outer, rowTop, rowHeight }: CardLayout, ratio: number) {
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
  const middle = rowTop + rowHeight / 2
  const lift = (parseFloat(getComputedStyle(textBox).paddingBottom) * ratio) / 2
  const baseline = Math.round(middle - lift + (metrics.fontBoundingBoxAscent - metrics.fontBoundingBoxDescent) / 2)
  const letters = [...text].map((char, index) => ({ char, x: left + context.measureText(text.slice(0, index)).width }))
  const step = readToken('--step-action-letter')
  const letterDuration = readToken('--duration-type')
  return {
    letters,
    font,
    color: readText('--color-text-card-action'),
    baseline,
    icon: { x: left + metrics.width + gap, middle, size, stroke },
    step,
    letterDuration,
    distance: readToken('--type-distance') * ratio,
    duration: letters.length * step + letterDuration,
  }
}

export function drawAction(context: CanvasRenderingContext2D, action: Action, reveal: number) {
  const { letters, font, color, baseline, icon, step, letterDuration, distance } = action
  const progress = (index: number) => easeOut(clamp((reveal - index * step) / letterDuration, 0, 1))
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
    context.globalAlpha = p
    context.strokeStyle = color
    context.lineWidth = icon.stroke
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.translate(icon.x, icon.middle - icon.size / 2 + (1 - p) * distance)
    context.scale(unit, unit)
    context.stroke(ARROW.path)
  }
  context.restore()
}
