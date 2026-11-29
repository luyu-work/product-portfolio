import globe from '../../../assets/icons/globe.svg'
import whatsapp from '../../../assets/icons/whatsapp.svg'
import telegram from '../../../assets/icons/telegram.svg'
import arrowLeft from '../../../assets/icons/arrow-left.svg'
import arrowRight from '../../../assets/icons/arrow-right.svg'
import arrowUp from '../../../assets/icons/arrow-up.svg'
import arrowUpRight from '../../../assets/icons/arrow-up-right.svg'
import gmail from '../../../assets/icons/gmail.svg'
import close from '../../../assets/icons/close.svg'
import play from '../../../assets/icons/play.svg'
import pause from '../../../assets/icons/pause.svg'
import externalLink from '../../../assets/icons/external-link.svg'
import styles from './Icon.module.css'

const icons = { globe, whatsapp, telegram, arrowLeft, arrowRight, arrowUp, arrowUpRight, gmail, close, play, pause, externalLink }
export type IconName = keyof typeof icons
const GLYPH = 16
const LARGE: IconName[] = ['arrowUpRight', 'gmail', 'externalLink']

type IconProps = {
  name: IconName
  frame?: { width: number; height: number }
}

export function Icon({ name, frame }: IconProps) {
  const grid = LARGE.includes(name) ? 24 : GLYPH
  const { width, height } = frame ?? { width: grid, height: grid }
  const viewBox = `${(grid - width) / 2} ${(grid - height) / 2} ${width} ${height}`
  return (
    <svg className={styles.icon} viewBox={viewBox} aria-hidden="true">
      <use href={`${icons[name]}#icon`} />
    </svg>
  )
}
