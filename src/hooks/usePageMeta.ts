import { useEffect } from 'react'
import { SITE_URL } from '../config/site'
import { useI18n } from '../i18n/useI18n'

const write = (selector: string, attribute: string, value: string) => document.querySelector(selector)?.setAttribute(attribute, value)

export function usePageMeta(path = '', title?: string, description?: string) {
  const { meta } = useI18n().dictionary
  const heading = title ? `${title} – ${meta.title}` : meta.title
  const summary = description ?? meta.description

  useEffect(() => {
    document.title = heading
    write('meta[name="description"]', 'content', summary)
    write('link[rel="canonical"]', 'href', `${SITE_URL}${path}`)
  }, [path, heading, summary])
}
