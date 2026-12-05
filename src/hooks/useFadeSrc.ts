import { sleep } from '../lib/async'
import { decodeSource } from '../lib/images'
import { readToken } from '../lib/tokens'
import { useSwap } from './useSwap'

function prepare(src: string | undefined) {
  return Promise.all([sleep(readToken('--duration-image-fade')), decodeSource(src ?? '')])
}

export function useFadeSrc(src: string | undefined) {
  const [shown, fading] = useSwap(src, prepare)
  return { src: shown, 'data-fading': fading || undefined }
}
