import { useLayoutEffect, useState, type RefObject } from 'react'

export type Thumb = { x: number; width: number }

export function useThumb(list: RefObject<HTMLElement | null>, active: string) {
  const [thumb, setThumb] = useState<Thumb | null>(null)

  useLayoutEffect(() => {
    const element = list.current
    if (!element) return
    const measure = () => {
      const current = element.querySelector<HTMLElement>('[aria-selected="true"]')
      if (!current) return
      const box = current.getBoundingClientRect()
      setThumb({ x: box.left - element.getBoundingClientRect().left, width: box.width })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [active, list])

  return thumb
}
