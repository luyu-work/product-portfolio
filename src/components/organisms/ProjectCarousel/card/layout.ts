import { readToken } from '../../../../lib/tokens'

export type Area = { x: number; y: number; w: number; h: number }
export type CardLayout = ReturnType<typeof readLayout>

export function readLayout(element: HTMLElement, ratio: number) {
  const box = element.getBoundingClientRect()
  const article = element.firstElementChild as HTMLElement
  const image = article.querySelector('img:not([data-ui])') as HTMLImageElement
  const imageBox = image.parentElement as HTMLElement
  const ui = imageBox.querySelector<HTMLImageElement>('img[data-ui]')
  const articleStyle = getComputedStyle(article)

  const place = (target: HTMLElement): Area => {
    const rect = target.getBoundingClientRect()
    const x = Math.round((rect.left - box.left) * ratio)
    const y = Math.round((rect.top - box.top) * ratio)
    return { x, y, w: Math.round((rect.right - box.left) * ratio) - x, h: Math.round((rect.bottom - box.top) * ratio) - y }
  }
  const radiusOf = (target: Element) => parseFloat(getComputedStyle(target).borderTopLeftRadius) * ratio || 0

  const outer = place(article)
  const frame = place(imageBox)
  const borderWidth = Math.round(parseFloat(articleStyle.borderTopWidth) * ratio) || 0
  const rowTop = outer.y + borderWidth
  return {
    size: { width: Math.round(box.width * ratio), height: Math.round(box.height * ratio) },
    label: article.querySelector<HTMLElement>('[data-action]'),
    image,
    ui: ui && ui.naturalWidth > 0 ? { image: ui, area: place(ui), radius: radiusOf(ui), brightness: 'dim' in ui.dataset ? readToken('--opacity-case-image') : 1 } : null,
    outer,
    frame,
    borderWidth,
    cardRadius: radiusOf(article),
    imageRadius: radiusOf(imageBox),
    rowTop,
    rowHeight: Math.round(readToken('--size-card-action') * ratio),
    pad: frame.y - rowTop,
  }
}
