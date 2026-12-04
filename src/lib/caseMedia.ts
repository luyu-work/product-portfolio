import type { Locale } from '../i18n/locales'
import { cssVars } from './cssVars'

export type MediaKind = 'image' | 'video'

const files = import.meta.glob<string>('../assets/{images,videos}/cases/*/*.{webp,webm}', { eager: true, import: 'default' })
const sizes = import.meta.glob<[number, number]>('../assets/images/cases/*/*.webp', { eager: true, query: '?size', import: 'default' })
const dimensions = new Map(Object.entries(sizes).map(([path, [width, height]]) => [files[path], { width, height, style: cssVars({ '--ratio-image': `${width} / ${height}` }) }]))
const folders: Record<MediaKind, { folder: string; extension: string }> = {
  image: { folder: 'images', extension: 'webp' },
  video: { folder: 'videos', extension: 'webm' },
}

export const imageSize = (src?: string) => dimensions.get(src ?? '')

export function caseMedia(slug: string, name: string, locale: Locale, kind: MediaKind = 'image') {
  const { folder, extension } = folders[kind]
  const path = (file: string) => `../assets/${folder}/cases/${slug}/${file}.${extension}`
  return files[path(`${locale}-${name}`)] ?? files[path(name)]
}
