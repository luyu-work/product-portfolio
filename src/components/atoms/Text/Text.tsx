import type { CSSProperties, ElementType } from 'react'
import { cx } from '../../../lib/cx'
import styles from './Text.module.css'

type Variant = 'h1' | 'title-m' | 'title-r' | 'large-text-r' | 'text-sb' | 'text-m' | 'text-r' | 'caption-m' | 'caption-r'
type Tone = 'primary' | 'secondary' | 'body' | 'accent' | 'inherit'

type TextProps = {
  variant: Variant
  tone?: Tone
  as?: ElementType
  center?: boolean
  typed?: { delay: number; step: number; flat?: boolean }
  children: string | string[]
}

export function Text({ variant, tone = 'primary', as: Tag = 'span', center, typed, children }: TextProps) {
  const classes = cx(`type-${variant}`, styles[tone], center && styles.center, typed?.flat && styles.flat)
  if (!typed) return <Tag className={classes}>{children}</Tag>

  const text = Array.isArray(children) ? children.join('') : children
  const words = text.split(' ').map((word) => [...word])
  const starts = words.map((_, index) => words.slice(0, index).reduce((sum, chars) => sum + chars.length + 1, 0))
  return (
    <Tag className={classes}>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true" key={text}>
        {words.map((chars, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && ' '}
            <span className={styles.word}>
              {chars.map((char, charIndex) => {
                const style = { '--char-delay': `${typed.delay + (starts[wordIndex] + charIndex) * typed.step}ms` } as CSSProperties
                return (
                  <span key={charIndex} className={styles.char} style={style}>
                    {char}
                  </span>
                )
              })}
            </span>
          </span>
        ))}
      </span>
    </Tag>
  )
}
