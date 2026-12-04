import arrowLeft from '../../../assets/icons/arrow-left.svg'
import arrowRight from '../../../assets/icons/arrow-right.svg'
import arrowUp from '../../../assets/icons/arrow-up.svg'
import arrowUpRight from '../../../assets/icons/arrow-up-right.svg'
import close from '../../../assets/icons/close.svg'
import expand from '../../../assets/icons/expand.svg'
import externalLink from '../../../assets/icons/external-link.svg'
import globe from '../../../assets/icons/globe.svg'
import gmail from '../../../assets/icons/gmail.svg'
import pause from '../../../assets/icons/pause.svg'
import play from '../../../assets/icons/play.svg'
import telegram from '../../../assets/icons/telegram.svg'
import whatsapp from '../../../assets/icons/whatsapp.svg'
import { readToken } from '../../../lib/tokens'
import styles from './Icon.module.css'

const icons = { arrowLeft, arrowRight, arrowUp, arrowUpRight, close, expand, externalLink, globe, gmail, pause, play, telegram, whatsapp }
export type IconName = keyof typeof icons

const GRID = 16
const LARGE_GRID = 24
const LARGE: IconName[] = ['arrowUpRight', 'gmail', 'externalLink']

export function Icon({ name, frame }: { name: IconName; frame?: `--${string}` }) {
  const grid = LARGE.includes(name) ? LARGE_GRID : GRID
  const side = frame ? readToken(frame) : grid
  const offset = (grid - side) / 2
  return (
    <svg className={styles.icon} viewBox={`${offset} ${offset} ${side} ${side}`} aria-hidden="true">
      <use href={`${icons[name]}#icon`} />
    </svg>
  )
}
