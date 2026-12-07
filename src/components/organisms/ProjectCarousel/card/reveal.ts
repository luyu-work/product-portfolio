import { clamp } from '../../../../lib/math'
import { readToken } from '../../../../lib/tokens'

export type Timing = { step: number; duration: number }

export const actionTiming = (): Timing => ({ step: readToken('--step-action-letter'), duration: readToken('--duration-type') })

export const revealTime = (letters: number, { step, duration }: Timing) => letters * step + duration

export const letterShown = (reveal: number, index: number, { step, duration }: Timing) => 1 - (1 - clamp((reveal - index * step) / duration, 0, 1)) ** 4
