const LINE_TOLERANCE = 2

type Run = { text: string; left: number; top: number; font: string; size: number; weight: string; color: string; spacing: number }

function nodeRuns(node: Node, parent: Element, origin: DOMRect) {
  const text = node.textContent ?? ''
  const style = getComputedStyle(parent)
  const range = document.createRange()
  const runs: Run[] = []
  let line: { start: number; top: number; left: number } | null = null

  const push = (end: number) => {
    if (!line) return
    runs.push({
      text: text.slice(line.start, end).replace(/\s+$/, ''),
      left: line.left - origin.left,
      top: line.top - origin.top,
      font: style.fontFamily,
      size: parseFloat(style.fontSize),
      weight: style.fontWeight,
      color: style.color,
      spacing: style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing),
    })
  }

  for (let i = 0; i < text.length; i++) {
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    const rect = range.getClientRects()[0]
    if (!rect || rect.width === 0 || (line && Math.abs(rect.top - line.top) <= LINE_TOLERANCE)) continue
    push(i)
    line = { start: i, top: rect.top, left: rect.left }
  }
  push(text.length)
  return runs
}

function collectRuns(root: HTMLElement, skip: HTMLElement | null) {
  const origin = root.getBoundingClientRect()
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const runs: Run[] = []
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement
    if (!parent || !node.textContent?.trim() || skip?.contains(parent)) continue
    runs.push(...nodeRuns(node, parent, origin))
  }
  return runs
}

export function prepareText(context: CanvasRenderingContext2D) {
  context.textRendering = 'geometricPrecision'
  context.textBaseline = 'alphabetic'
}

export function createTextLayer(root: HTMLElement, skip: HTMLElement | null, size: { width: number; height: number }, ratio: number) {
  const runs = collectRuns(root, skip)
  const layer = Object.assign(document.createElement('canvas'), size)
  const context = layer.getContext('2d')
  if (!context) return layer
  prepareText(context)
  runs.forEach((run) => {
    context.font = `${run.weight} ${run.size * ratio}px ${run.font}`
    context.letterSpacing = `${run.spacing * ratio}px`
    context.fillStyle = run.color
    const ascent = context.measureText(run.text).fontBoundingBoxAscent
    context.fillText(run.text, run.left * ratio, Math.round(run.top * ratio + 0.01) + Math.round(ascent))
  })
  return layer
}
