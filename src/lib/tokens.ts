const MAX_PIXEL_RATIO = 3

const root = () => getComputedStyle(document.documentElement)

export const readText = (name: string) => root().getPropertyValue(name).trim()

const SECONDS = /[0-9.]s$/

export const readToken = (name: string) => {
  const text = readText(name)
  const value = parseFloat(text) || 0
  return SECONDS.test(text) ? value * 1000 : value
}

export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO)

export const toSeconds = (milliseconds: number) => milliseconds / 1000

export const readSeconds = (name: string) => toSeconds(readToken(name))
