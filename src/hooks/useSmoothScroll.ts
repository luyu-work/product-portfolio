import { useEffect } from 'react'
import { createSmoothScroll } from '../lib/scroll'

export const useSmoothScroll = () => useEffect(createSmoothScroll, [])
