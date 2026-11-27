import { useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
const scrolls = new Map<string, number>()

const notify = () => listeners.forEach((listener) => listener())

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('popstate', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('popstate', listener)
  }
}

export const usePath = () => useSyncExternalStore(subscribe, () => location.pathname)

export const projectPath = (slug: string) => `/projects/${slug}`
export const matchProject = (path: string) => /^\/projects\/([\w-]+)\/?$/.exec(path)?.[1] ?? null

export const savedScroll = (path: string) => scrolls.get(path) ?? 0

export function navigate(path: string) {
  scrolls.set(location.pathname, window.scrollY)
  history.pushState({ app: true }, '', path)
  notify()
}

export function replace(path: string) {
  history.replaceState({ app: true }, '', path)
  notify()
}

export function goBack() {
  if (history.state?.app) history.back()
  else replace('/')
}
