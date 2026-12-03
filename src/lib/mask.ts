import { cssVars } from './cssVars'

export const maskVars = (source?: string) => (source ? cssVars({ '--media-mask': `url("${source}")` }) : undefined)
