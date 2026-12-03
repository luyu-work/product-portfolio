export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

export const mix = (from: number, to: number, t: number) => from + (to - from) * t
