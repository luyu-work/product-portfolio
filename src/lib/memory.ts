export const seenPages = new Set<string>()

export type Track = { starts: number[]; snaps: number[]; max: number }

export const carouselMemory = { played: false, offset: 0, track: null as Track | null }
