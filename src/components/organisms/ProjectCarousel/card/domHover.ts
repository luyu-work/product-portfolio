import { actionTiming, letterShown, revealTime } from './reveal'

const painted = new WeakMap<HTMLElement, string>()
const lettersOf = (card: HTMLElement) => card.querySelectorAll<HTMLElement>('[data-letter]')

export const domRevealTime = (card: HTMLElement) => revealTime(lettersOf(card).length - 1, actionTiming())

export function applyHover(card: HTMLElement, hover = 0, reveal = 0) {
  const next = `${hover} ${reveal}`
  if ((painted.get(card) ?? '0 0') === next) return
  painted.set(card, next)
  const timing = actionTiming()
  card.style.setProperty('--card-hover', String(hover))
  lettersOf(card).forEach((letter, index) => letter.style.setProperty('--letter-shown', String(letterShown(reveal, index, timing))))
}
