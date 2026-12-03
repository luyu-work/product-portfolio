import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'
import { SITE_URL, TELEGRAM_URL } from '../src/config/site'
import { en } from '../src/i18n/dictionaries/en'
import { ru } from '../src/i18n/dictionaries/ru'
import type { ProjectSlug } from '../src/i18n/types'

type Page = { path: string; title: string; description: string; image: string; data: object }

const person = { '@type': 'Person', name: ru.hero.name, alternateName: en.hero.name, url: SITE_URL }

const home: Page = {
  path: '',
  title: ru.meta.title,
  description: ru.meta.description,
  image: 'og/home.jpg',
  data: { '@type': 'ProfilePage', url: SITE_URL, mainEntity: { ...person, jobTitle: ru.hero.role, knowsAbout: ru.hero.skills, sameAs: [TELEGRAM_URL] } },
}

const cases = (Object.keys(ru.projects) as ProjectSlug[]).map((slug): Page => {
  const { title, description } = ru.projects[slug]
  const path = `projects/${slug}`
  const image = `og/${slug}.jpg`
  return { path, title: `${title} – ${ru.meta.title}`, description, image, data: { '@type': 'CreativeWork', name: title, description, url: `${SITE_URL}${path}`, image: `${SITE_URL}${image}`, author: person } }
})

const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')

function render(html: string, { path, title, description, image, data }: Page) {
  const url = `${SITE_URL}${path}`
  const properties = { 'og:type': 'website', 'og:locale': 'ru_RU', 'og:locale:alternate': 'en_US', 'og:url': url, 'og:title': title, 'og:description': description, 'og:image': `${SITE_URL}${image}`, 'og:image:width': '1200', 'og:image:height': '630' }
  const tags = [
    `<title>${escape(title)}</title>`,
    `<link rel="canonical" href="${url}" />`,
    ...Object.entries(properties).map(([name, value]) => `<meta property="${name}" content="${escape(value)}" />`),
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replaceAll('<', '\\u003c')}</script>`,
  ]
  return html.replace(/<title>.*<\/title>/, () => tags.join('\n    ')).replace('<meta name="description" content="" />', () => `<meta name="description" content="${escape(description)}" />`)
}

const sitemap = (pages: Page[]) =>
  ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">', ...pages.map(({ path }) => `  <url><loc>${SITE_URL}${path}</loc></url>`), '</urlset>', ''].join('\n')

export const seo = (): Plugin => ({
  name: 'seo',
  apply: 'build',
  writeBundle({ dir = 'dist' }) {
    const index = join(dir, 'index.html')
    const html = readFileSync(index, 'utf8')
    mkdirSync(join(dir, 'projects'), { recursive: true })
    cases.forEach((page) => writeFileSync(join(dir, `${page.path}.html`), render(html, page)))
    writeFileSync(index, render(html, home))
    writeFileSync(join(dir, '404.html'), render(html, home).replace('</title>', '</title><meta name="robots" content="noindex" />'))
    writeFileSync(join(dir, 'sitemap.xml'), sitemap([home, ...cases]))
  },
})
