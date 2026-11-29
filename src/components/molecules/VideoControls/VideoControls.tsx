import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { useI18n } from '../../../i18n/useI18n'
import { cx } from '../../../lib/cx'
import { readSeconds, readToken } from '../../../lib/tokens'
import { Icon } from '../../atoms/Icon/Icon'
import { Text } from '../../atoms/Text/Text'
import styles from './VideoControls.module.css'

type VideoControlsProps = { video: HTMLVideoElement; surface: HTMLElement }

const format = (seconds: number) => {
  const whole = Math.floor(seconds)
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}
const toggle = (video: HTMLVideoElement) => (video.paused ? video.play().catch(() => {}) : video.pause())
const jump = (video: HTMLVideoElement, time: number) => {
  video.currentTime = time
}
const isControl = (target: EventTarget | null) => target instanceof Element && target.closest('button, input') !== null

export function VideoControls({ video, surface }: VideoControlsProps) {
  const { dictionary } = useI18n()
  const root = useRef<HTMLDivElement>(null)
  const seek = useRef<HTMLInputElement>(null)
  const hovered = useRef(false)
  const scrubbing = useRef(false)
  const resume = useRef(false)
  const pending = useRef<number | null>(null)
  const target = useRef<number | null>(null)
  const [playing, setPlaying] = useState(!video.paused)
  const [time, setTime] = useState(Math.floor(video.currentTime))
  const [duration, setDuration] = useState(video.duration || 0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const sync = () => {
      setPlaying(!video.paused)
      setTime(Math.floor(video.currentTime))
      setDuration(video.duration || 0)
    }
    const events = ['play', 'pause', 'timeupdate', 'durationchange', 'seeked']
    events.forEach((event) => video.addEventListener(event, sync))
    sync()
    return () => events.forEach((event) => video.removeEventListener(event, sync))
  }, [video])

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const input = seek.current
      if (input && !scrubbing.current && !video.seeking) {
        input.value = String(video.currentTime)
        input.style.setProperty('--progress', `${(video.currentTime / (video.duration || 1)) * 100}%`)
      }
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [video])

  useEffect(() => {
    const delay = readToken('--delay-viewer-controls')
    let timer = 0
    const held = () => hovered.current || scrubbing.current || root.current?.querySelector(':focus-visible') != null
    const hide = () => (held() ? schedule() : setVisible(false))
    const schedule = () => {
      clearTimeout(timer)
      timer = window.setTimeout(hide, delay)
    }
    const show = () => {
      setVisible(true)
      schedule()
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      show()
      if (event.key === ' ' && !isControl(event.target)) {
        event.preventDefault()
        toggle(video)
      }
    }
    surface.addEventListener('pointermove', show)
    surface.addEventListener('pointerdown', show)
    window.addEventListener('keydown', onKey)
    const appear = requestAnimationFrame(show)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(appear)
      surface.removeEventListener('pointermove', show)
      surface.removeEventListener('pointerdown', show)
      window.removeEventListener('keydown', onKey)
    }
  }, [video, surface])

  const seekTo = (time: number) => {
    if (video.seeking) pending.current = time
    else jump(video, time)
  }

  const scrubTo = (value: number) => {
    const time = Math.min(Math.max(value, 0), duration)
    seek.current?.style.setProperty('--progress', `${(time / (duration || 1)) * 100}%`)
    setTime(Math.floor(time))
    if (scrubbing.current) target.current = time
    else seekTo(time)
  }

  useEffect(() => {
    const next = () => {
      if (pending.current === null) return
      jump(video, pending.current)
      pending.current = null
    }
    video.addEventListener('seeked', next)
    return () => video.removeEventListener('seeked', next)
  }, [video])

  const startScrub = () => {
    scrubbing.current = true
    resume.current = !video.paused
    video.pause()
    window.addEventListener(
      'pointerup',
      () => {
        scrubbing.current = false
        if (target.current !== null) seekTo(target.current)
        target.current = null
        if (resume.current) video.play().catch(() => {})
      },
      { once: true },
    )
  }

  const onSeekKey = (event: KeyboardEvent<HTMLInputElement>) => {
    const step = readSeconds('--viewer-seek-step')
    const direction = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key]
    if (!direction) return
    event.preventDefault()
    scrubTo(video.currentTime + direction * step)
  }

  const size = readToken('--size-viewer-toggle')
  const hover = (value: boolean) => (event: { pointerType: string }) => {
    if (event.pointerType === 'mouse') hovered.current = value
  }

  return (
    <div ref={root} className={cx(styles.controls, !visible && styles.hidden)} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button className={styles.toggle} type="button" aria-label={playing ? dictionary.study.pause : dictionary.study.play} onClick={() => toggle(video)}>
        <Icon name={playing ? 'pause' : 'play'} frame={{ width: size, height: size }} />
      </button>
      <span className={styles.time}>
        <Text variant="caption-m" tone="inherit">
          {format(time)}
        </Text>
      </span>
      <input
        ref={seek}
        className={styles.seek}
        type="range"
        min={0}
        max={duration}
        step="any"
        defaultValue={0}
        aria-label={dictionary.study.seek}
        aria-valuetext={`${format(time)} / ${format(duration)}`}
        style={{ '--progress': '0%' } as CSSProperties}
        onPointerDown={startScrub}
        onInput={(event) => scrubTo(Number(event.currentTarget.value))}
        onKeyDown={onSeekKey}
      />
      <span className={styles.time}>
        <Text variant="caption-m" tone="inherit">
          {format(duration)}
        </Text>
      </span>
    </div>
  )
}
