import { Fragment } from 'react'
import { cssVars } from '../../../lib/cssVars'
import styles from './Text.module.css'

export type Typing = { delay: number; step: number }

export function TypedText({ text, delay, step }: Typing & { text: string }) {
  const lines = text.split('\n').map((line) => line.split(' ').map((word) => [...word]))
  const lineStarts = lines.map((_, lineIndex) =>
    lines.slice(0, lineIndex).reduce((sum, words) => sum + words.reduce((lineSum, chars) => lineSum + chars.length + 1, 0), 0),
  )
  const blocks = lines.map((words, lineIndex) =>
    words.map((chars, wordIndex) => ({
      chars,
      start: lineStarts[lineIndex] + words.slice(0, wordIndex).reduce((sum, prev) => sum + prev.length + 1, 0),
    })),
  )
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true" key={text}>
        {blocks.map((words, lineIndex) => (
          <Fragment key={lineIndex}>
            {lineIndex > 0 && <br />}
            {words.map(({ chars, start }, wordIndex) => (
              <span key={wordIndex}>
                {wordIndex > 0 && ' '}
                <span className={styles.word}>
                  {chars.map((char, charIndex) => (
                    <span key={charIndex} className={styles.char} style={cssVars({ '--char-delay': `${delay + (start + charIndex) * step}ms` })}>
                      {char}
                    </span>
                  ))}
                </span>
              </span>
            ))}
          </Fragment>
        ))}
      </span>
    </>
  )
}
