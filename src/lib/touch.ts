const TOUCH_QUERY = '(hover: none) and (pointer: coarse)'

export const isTouch = () => matchMedia(TOUCH_QUERY).matches
