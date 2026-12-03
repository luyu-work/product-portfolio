import type { Locale } from '../i18n/locales'

export type MediaKind = 'image' | 'video'

const files = import.meta.glob<string>('../assets/{images,videos}/cases/*/*.{webp,webm}', { eager: true, import: 'default' })
const folders: Record<MediaKind, { folder: string; extension: string }> = {
  image: { folder: 'images', extension: 'webp' },
  video: { folder: 'videos', extension: 'webm' },
}

export function caseMedia(slug: string, name: string, locale: Locale, kind: MediaKind = 'image') {
  const { folder, extension } = folders[kind]
  const path = (file: string) => `../assets/${folder}/cases/${slug}/${file}.${extension}`
  return files[path(`${locale}-${name}`)] ?? files[path(name)]
}
