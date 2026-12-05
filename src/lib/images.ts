const preloaded = new Map<string, HTMLImageElement>()

export const decodeImage = (image: HTMLImageElement) => image.decode().catch(() => undefined)
export const decodeSource = (src: string) => decodeImage(Object.assign(new Image(), { src }))

function hold(source: string, priority: HTMLImageElement['fetchPriority']) {
  if (preloaded.has(source)) return null
  const image = Object.assign(new Image(), { fetchPriority: priority, src: source })
  preloaded.set(source, image)
  return image
}

export function preloadImages(sources: string[]) {
  sources.forEach((source) => {
    const image = hold(source, 'auto')
    if (image) void decodeImage(image)
  })
}

export async function fetchImages(sources: string[]) {
  for (const source of sources) {
    const image = hold(source, 'low')
    if (image) await new Promise((settle) => (image.onload = image.onerror = settle))
  }
}

export const decodeWithin = (elements: HTMLElement[]) => Promise.all(elements.flatMap((element) => Array.from(element.querySelectorAll('img'))).map(decodeImage))
