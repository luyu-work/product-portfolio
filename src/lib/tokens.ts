const MAX_PIXEL_RATIO = 2

const root = () => getComputedStyle(document.documentElement)

export const readText = (name: string) => root().getPropertyValue(name).trim()

export const readToken = (name: string) => parseFloat(readText(name)) || 0

export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)
