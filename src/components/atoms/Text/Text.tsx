import type { ElementType } from 'react'
import { cx } from '../../../lib/cx'
import styles from './Text.module.css'
import { TypedText, type Typing } from './TypedText'

type Variant = 'h1' | 'title-m' | 'title-r' | 'large-text-r' | 'text-sb' | 'text-m' | 'text-r' | 'caption-m' | 'caption-r'
type Tone = 'primary' | 'secondary' | 'body' | 'accent' | 'inherit'

type TextProps = {
  variant: Variant
  tone?: Tone
  as?: ElementType
  center?: boolean
  typed?: Typing
  children: string | string[]
}

export function Text({ variant, tone = 'primary', as: Tag = 'span', center, typed, children }: TextProps) {
  const className = cx(`type-${variant}`, styles[tone], center && styles.center, typed?.flat && styles.flat)
  return <Tag className={className}>{typed ? <TypedText {...typed} text={[children].flat().join('')} /> : children}</Tag>
}
