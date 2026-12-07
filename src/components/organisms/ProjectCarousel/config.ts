export const CURL = {
  fromRight: 110,
  radius: 330,
  ramp: 140,
  maxAngle: 1.5,
  flare: 1.4,
  spread: 3,
  lift: 160,
  step: 4,
  segment: 4,
}
export const SHADE = 0.3
export const INTRO = {
  delay: 0,
  shift: 1000,
  duration: 1.5,
  ease: 'power2.out',
  liftEase: 'power3.out',
  sweep: { delay: 0.3, duration: 1, ease: 'power1.inOut' },
  fade: 0.15,
}
export const REST_POSE = { offset: 0, lift: 0, front: 1, pull: 0, scale: 1 }
export const START_POSE = { offset: -INTRO.shift, lift: 1, front: 0, pull: 1, scale: 1 }
export const LANDING = { scale: 0.96, duration: 0.12, ease: 'back.out(4.9)', fade: 0.12, warm: 0.001 }
export const PINCH = { amount: 0.3, lead: 380, peak: 130, length: 420, lift: 60, glow: 0.12 }
export const PULL = { at: 530, soft: 220, strength: 0.6 }
export const FLY = { start: 60, length: 480, z: 1100, power: 2 }
export const PAGE_INTRO_MS = 1000
export const PAGE_READY_MS = 2000
export const VISIBLE = 0.9
export const IDLE_TIMEOUT_MS = 200
export const FRAME_MS = 16
export const REVEAL_FADE = 0.4
export const RESIZE_SETTLE_MS = 150
export const SNAP = { duration: 0.9, wheelDuration: 0.45, power: 3, throw: 0.25 }
export const HOVER = { shrink: 0.32, ease: 'power3.out', textDelay: 0.16, back: 0.5, backAfter: 0.75, hideSpeed: 2, hideEase: 'power2.inOut' }
export const DRAG_START = 4
export const CLICK_MAX_MS = 250
export const WHEEL_IDLE_MS = 70
export const WHEEL_TAKEOVER = 8
export const RUBBER = 0.35
export const FRONT_RUNOUT = 200
export const BEND_LENGTH = 1400
