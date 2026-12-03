import { readFileSync } from 'node:fs'
import { setTimeout as sleep } from 'node:timers/promises'
import { createTracer } from './trace.mjs'

const PROBE = readFileSync(new URL('./probe.js', import.meta.url), 'utf8')

const NETWORKS = {
  slow4g: { latency: 150, down: 1600, up: 750 },
  fast4g: { latency: 60, down: 9000, up: 1500 },
  '3g': { latency: 300, down: 700, up: 300 },
}

export const networks = Object.keys(NETWORKS)

export async function openPage(chrome, { width, height, mobile, cpu, net }) {
  const traffic = { bytes: 0, requests: 0, errors: [] }
  chrome.on('Network.loadingFinished', ({ encodedDataLength }) => {
    traffic.bytes += encodedDataLength
    traffic.requests += 1
  })
  chrome.on('Runtime.exceptionThrown', ({ exceptionDetails }) => traffic.errors.push(exceptionDetails.exception?.description ?? exceptionDetails.text))

  await Promise.all(['Page.enable', 'Runtime.enable', 'Network.enable'].map((method) => chrome.send(method)))
  await chrome.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile })
  if (mobile) await chrome.send('Emulation.setTouchEmulationEnabled', { enabled: true })
  await chrome.send('Emulation.setCPUThrottlingRate', { rate: cpu })
  const profile = NETWORKS[net]
  if (profile) await chrome.send('Network.emulateNetworkConditions', { offline: false, latency: profile.latency, downloadThroughput: (profile.down * 1000) / 8, uploadThroughput: (profile.up * 1000) / 8 })
  await chrome.send('Page.addScriptToEvaluateOnNewDocument', { source: PROBE })

  const run = async (expression) => {
    const { result, exceptionDetails } = await chrome.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }

  const until = async (expression, timeout = 30000) => {
    const end = Date.now() + timeout
    while (Date.now() < end) {
      if (await run(`Boolean(${expression})`).catch(() => false)) return true
      await sleep(50)
    }
    return false
  }

  const mouse = (type, point, extra = {}) => chrome.send('Input.dispatchMouseEvent', { type, ...point, ...extra })

  const click = async (selector) => {
    const point = await run(`(() => { const element = document.querySelector(${JSON.stringify(selector)}); if (!element) return null; element.scrollIntoView({ block: 'center', behavior: 'instant' }); const box = element.getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 } })()`)
    if (!point) return false
    await sleep(900)
    const fresh = await run(`(() => { const box = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 } })()`)
    await run('__probe.start()')
    await mouse('mousePressed', fresh, { button: 'left', clickCount: 1 })
    await mouse('mouseReleased', fresh, { button: 'left', clickCount: 1 })
    return true
  }

  const flick = async () => {
    const point = { x: Math.round(width / 2), y: Math.round(height / 2) }
    const atEnd = 'scrollY >= document.documentElement.scrollHeight - innerHeight - 2'
    const end = Date.now() + 15000
    let previous = -1
    while (Date.now() < end && !(await run(atEnd))) {
      if (mobile) {
        await chrome.send('Input.synthesizeScrollGesture', { ...point, yDistance: -height * 2, speed: 5000, gestureSourceType: 'touch' })
        const position = await run('scrollY')
        if (position === previous) break
        previous = position
      } else {
        await mouse('mouseWheel', point, { deltaX: 0, deltaY: 400 })
        await sleep(30)
      }
    }
    await sleep(800)
  }

  const heap = async () => {
    await chrome.send('HeapProfiler.collectGarbage')
    const { usedSize } = await chrome.send('Runtime.getHeapUsage')
    return Math.round(usedSize / 1e6)
  }

  return { run, until, click, flick, heap, traffic, tracer: createTracer(chrome), goto: (url) => chrome.send('Page.navigate', { url }) }
}
