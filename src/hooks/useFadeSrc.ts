import { sleep } from '../lib/async'
import { decodeImage } from '../lib/images'
import { readToken } from '../lib/tokens'
import { useSwap } from './useSwap'

function prepare(src: string | undefined) {
  const loader = new Image()
  loader.src = src ?? ''
  return Promise.all([sleep(readToken('--duration-image-fade')), decodeImage(loader)])
}

export function useFadeSrc(src: string | undefined) {
  const [shown, fading] = useSwap(src, prepare)
  return { src: shown, 'data-fading': fading || undefined }
}
