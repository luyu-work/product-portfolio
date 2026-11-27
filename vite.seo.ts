import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { loadEnv, type Plugin } from 'vite'
import { seo } from './seo.config.ts'

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

function readThemeColor(root: string) {
  const tokens = readFileSync(resolve(root, 'src/styles/tokens.css'), 'utf-8')
  return /--night:\s*(#[0-9a-fA-F]{6})/.exec(tokens)?.[1] ?? ''
}

export function seoPlugin(): Plugin {
  let siteUrl = ''
  let theme = ''

  const absolute = (path: string) => (siteUrl ? `${siteUrl}${path}` : path)

  const head = () => {
    const json = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${absolute('/')}#organization`,
          name: seo.name,
          description: seo.description,
          ...(siteUrl && { url: absolute('/'), logo: absolute(seo.logo) }),
          email: seo.email,
          sameAs: [seo.telegram],
        },
        {
          '@type': 'WebSite',
          '@id': `${absolute('/')}#website`,
          name: seo.name,
          inLanguage: seo.lang,
          ...(siteUrl && { url: absolute('/') }),
          publisher: { '@id': `${absolute('/')}#organization` },
        },
      ],
    }
    const meta = [
      `<title>${escape(seo.title)}</title>`,
      `<meta name="description" content="${escape(seo.snippet)}" />`,
      '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />',
      '<meta name="color-scheme" content="dark" />',
      `<meta name="theme-color" content="${theme}" />`,
      siteUrl && `<link rel="canonical" href="${absolute('/')}" />`,
      '<meta property="og:type" content="website" />',
      `<meta property="og:site_name" content="${escape(seo.name)}" />`,
      `<meta property="og:locale" content="${seo.locale}" />`,
      `<meta property="og:title" content="${escape(seo.title)}" />`,
      `<meta property="og:description" content="${escape(seo.snippet)}" />`,
      siteUrl && `<meta property="og:url" content="${absolute('/')}" />`,
      `<meta property="og:image" content="${absolute(seo.image.path)}" />`,
      `<meta property="og:image:width" content="${seo.image.width}" />`,
      `<meta property="og:image:height" content="${seo.image.height}" />`,
      `<meta property="og:image:alt" content="${escape(seo.image.alt)}" />`,
      '<meta name="twitter:card" content="summary_large_image" />',
      `<meta name="twitter:title" content="${escape(seo.title)}" />`,
      `<meta name="twitter:description" content="${escape(seo.snippet)}" />`,
      `<meta name="twitter:image" content="${absolute(seo.image.path)}" />`,
      `<script type="application/ld+json">${JSON.stringify(json)}</script>`,
    ]
    return meta.filter(Boolean).join('\n    ')
  }

  const fallback = () =>
    `<noscript><h1>${escape(seo.name)}</h1><p>${escape(seo.description)}</p><p><a href="mailto:${seo.email}">${seo.email}</a> · <a href="${seo.telegram}">Telegram</a></p></noscript>`

  return {
    name: 'icegrid-seo',
    configResolved(config) {
      siteUrl = (loadEnv(config.mode, config.root, 'VITE_').VITE_SITE_URL || seo.url).replace(/\/$/, '')
      theme = readThemeColor(config.root)
    },
    transformIndexHtml(html) {
      return html.replace('{{seo-head}}', head()).replace('{{seo-fallback}}', fallback())
    },
    generateBundle() {
      const robots = ['User-agent: *', 'Allow: /', siteUrl && `Sitemap: ${absolute('/sitemap.xml')}`].filter(Boolean).join('\n')
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `${robots}\n` })
      if (!siteUrl) return
      const date = new Date().toISOString().slice(0, 10)
      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${absolute('/')}</loc>\n    <lastmod>${date}</lastmod>\n  </url>\n</urlset>\n`
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap })
    },
  }
}
