const decoded = new Map<string, HTMLImageElement>()

export function decodeImages(sources: string[]) {
  sources.forEach((source) => {
    if (decoded.has(source)) return
    const image = new Image()
    image.src = source
    decoded.set(source, image)
    void image.decode().catch(() => undefined)
  })
}
