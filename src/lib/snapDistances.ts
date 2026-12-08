import { readToken } from './tokens'

const DISTANCES = ['--type-distance', '--reveal-distance', '--appear-distance']

export function snapDistances() {
  const { style } = document.documentElement
  const distances = DISTANCES.map((name) => [name, readToken(name)] as const).filter(([, value]) => value)
  let applied = 0
  const apply = () => {
    const ratio = window.devicePixelRatio
    if (ratio === applied) return
    applied = ratio
    distances.forEach(([name, value]) => style.setProperty(name, `${Math.round(value * ratio) / ratio}px`))
  }
  apply()
  window.addEventListener('resize', apply)
}
