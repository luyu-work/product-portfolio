const isFiniteCss = (animation: Animation) => animation instanceof CSSAnimation && animation.effect?.getComputedTiming().iterations !== Infinity

export async function whenPageIntroDone(rounds: number, isCancelled: () => boolean) {
  for (let round = 0; round < rounds && !isCancelled(); round++) {
    const running = document.getAnimations().filter((animation) => isFiniteCss(animation) && animation.playState === 'running')
    if (!running.length) return
    await Promise.allSettled(running.map((animation) => animation.finished))
  }
}
