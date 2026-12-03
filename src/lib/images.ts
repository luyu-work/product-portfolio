const preloaded = new Map<string, HTMLImageElement>()

export const decodeImage = (image: HTMLImageElement) => image.decode().catch(() => undefined)

export function preloadImages(sources: string[]) {
  sources.forEach((source) => {
    if (preloaded.has(source)) return
    const image = new Image()
    image.src = source
    preloaded.set(source, image)
    void decodeImage(image)
  })
}

export const decodeWithin = (elements: HTMLElement[]) => Promise.all(elements.flatMap((element) => Array.from(element.querySelectorAll('img'))).map(decodeImage))
