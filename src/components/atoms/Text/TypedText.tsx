import { cssVars } from '../../../lib/cssVars'
import styles from './Text.module.css'

export type Typing = { delay: number; step: number; flat?: boolean }

export function TypedText({ text, delay, step }: Typing & { text: string }) {
  const words = text.split(' ').map((word) => [...word])
  const starts = words.map((_, index) => words.slice(0, index).reduce((sum, chars) => sum + chars.length + 1, 0))
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true" key={text}>
        {words.map((chars, wordIndex) => (
          <span key={wordIndex}>
            {wordIndex > 0 && ' '}
            <span className={styles.word}>
              {chars.map((char, charIndex) => (
                <span key={charIndex} className={styles.char} style={cssVars({ '--char-delay': `${delay + (starts[wordIndex] + charIndex) * step}ms` })}>
                  {char}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
    </>
  )
}
