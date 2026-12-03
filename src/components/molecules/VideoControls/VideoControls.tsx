import { useRef } from 'react'
import { useI18n } from '../../../i18n/useI18n'
import { cssVars } from '../../../lib/cssVars'
import { cx } from '../../../lib/cx'
import { formatClock } from '../../../lib/time'
import { Icon } from '../../atoms/Icon/Icon'
import { TimeLabel } from './TimeLabel'
import { useAutoHide } from './useAutoHide'
import { useScrubbing } from './useScrubbing'
import { useSeekBar } from './useSeekBar'
import { useVideoState } from './useVideoState'
import { togglePlayback } from './video'
import styles from './VideoControls.module.css'

export function VideoControls({ video, surface }: { video: HTMLVideoElement; surface: HTMLElement }) {
  const { study } = useI18n().dictionary
  const seek = useRef<HTMLInputElement>(null)
  const { playing, time, duration, setTime } = useVideoState(video)
  const { scrubbing, scrubTo, startScrub, onSeekKey } = useScrubbing({ video, seek, duration, onTime: setTime })
  useSeekBar(video, seek, scrubbing)
  const { root, visible, ...hover } = useAutoHide(video, surface, scrubbing)

  return (
    <div ref={root} className={cx(styles.controls, !visible && styles.hidden)} {...hover}>
      <button className={styles.toggle} type="button" aria-label={playing ? study.pause : study.play} onClick={() => togglePlayback(video)}>
        <Icon name={playing ? 'pause' : 'play'} frame="--size-viewer-toggle" />
      </button>
      <TimeLabel seconds={time} />
      <input
        ref={seek}
        className={styles.seek}
        type="range"
        min={0}
        max={duration}
        step="any"
        defaultValue={0}
        aria-label={study.seek}
        aria-valuetext={`${formatClock(time)} / ${formatClock(duration)}`}
        style={cssVars({ '--progress': '0%' })}
        onPointerDown={startScrub}
        onInput={(event) => scrubTo(Number(event.currentTarget.value))}
        onKeyDown={onSeekKey}
      />
      <TimeLabel seconds={duration} />
    </div>
  )
}
