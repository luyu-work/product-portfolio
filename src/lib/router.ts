import { useSyncExternalStore } from 'react'
import { listen } from './dom'
import { dropScrollMomentum } from './scroll'

const BASE = import.meta.env.BASE_URL.replace(/\/$/, '')
const PROJECT_PATH = /^\/projects\/([\w-]+)\/?$/
const listeners = new Set<() => void>()
const scrolls = new Map<string, number>()

const notify = () => {
  dropScrollMomentum()
  listeners.forEach((listener) => listener())
}
const current = () => location.pathname.slice(BASE.length) || '/'
const full = (path: string) => `${BASE}${path}`

function subscribe(listener: () => void) {
  listeners.add(listener)
  const unlisten = listen(window, {
    popstate: () => {
      dropScrollMomentum()
      listener()
    },
  })
  return () => {
    listeners.delete(listener)
    unlisten()
  }
}

export const usePath = () => useSyncExternalStore(subscribe, current)

export const projectPath = (slug: string) => `/projects/${slug}`
export const matchProject = (path: string) => PROJECT_PATH.exec(path)?.[1] ?? null

export const savedScroll = (path: string) => scrolls.get(path) ?? 0

export function navigate(path: string) {
  scrolls.set(current(), window.scrollY)
  history.pushState({ app: true }, '', full(path))
  notify()
}

export function replace(path: string) {
  history.replaceState(history.state, '', full(path))
  notify()
}

export function goBack() {
  if (history.state?.app) history.back()
  else replace('/')
}
