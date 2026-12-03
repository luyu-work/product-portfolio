import { setTimeout as sleep } from 'node:timers/promises'

const SCENE = '[class*="ProjectCarousel__scene"]'
const NEXT = '[class*="CarouselNav__nav"] button:last-of-type'
const PHOTO = '[class*="ZoomMedia__trigger"]:not([class*="ZoomMedia__video"])'
const VIDEO = '[class*="ZoomMedia__video"]'
const CLOSE = '[class*="MediaViewer__close"]'
const LAYER = '[class*="MediaViewer__layer"]'
const SLUGS = ['x', '1c', 'stories', 'lm', 'void']

const megabytes = (bytes) => Math.round(bytes / 1e5) / 10

async function load(page, base) {
  const started = Date.now()
  await page.goto(base)
  await page.until('document.querySelector("main") && document.readyState === "complete"', 90000)
  const ready = Date.now() - started
  await sleep(4000)
  const vitals = await page.run('({ fcp: Math.round(__probe.fcp), lcp: Math.round(__probe.lcp), shift: Math.round(__probe.shift * 1000) / 1000, blocking: Math.round(__probe.tasks.reduce((sum, task) => sum + Math.max(task - 50, 0), 0)), renderer: (() => { const gl = document.createElement("canvas").getContext("webgl2"); const info = gl?.getExtension("WEBGL_debug_renderer_info"); return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : "no WebGL" })() })')
  return { ...vitals, ready, megabytes: megabytes(page.traffic.bytes), requests: page.traffic.requests }
}

async function carousel(page) {
  await page.run('__probe.start()')
  await page.run(`document.querySelector('${SCENE}').scrollIntoView({ block: 'center', behavior: 'instant' })`)
  await sleep(5000)
  const intro = await page.run('__probe.stop()')
  await page.run('__probe.start()')
  for (let step = 0; step < 3; step++) {
    await page.run(`document.querySelector('${NEXT}').click()`)
    await sleep(1100)
  }
  return { intro, arrows: await page.run('__probe.stop()') }
}

async function visit(page, base, slug, dwell) {
  await page.run(`history.pushState({ app: true }, '', ${JSON.stringify(new URL(`projects/${slug}`, base).pathname)}); dispatchEvent(new PopStateEvent('popstate'))`)
  const before = page.traffic.bytes
  const started = Date.now()
  await page.until('document.querySelector("article") && [...document.querySelectorAll("article header img")].every((image) => image.complete && image.naturalWidth)')
  const cover = Date.now() - started
  await sleep(dwell)
  await page.tracer.start()
  await page.run('__probe.start()')
  await page.flick()
  const scroll = await page.run('__probe.stop()')
  const pipeline = await page.tracer.stop()
  return { cover, megabytes: megabytes(page.traffic.bytes - before), ...scroll, ...pipeline }
}

async function modal(page, selector, playing) {
  await page.run('window.scrollTo({ top: 0, behavior: "instant" })')
  await sleep(400)
  if (!(await page.click(selector))) return null
  const started = Date.now()
  let wait = 0
  if (playing) {
    await page.until(`document.querySelector('${LAYER} video')?.currentTime > 0 && !document.querySelector('${LAYER} video').paused`)
    wait = Date.now() - started
  }
  await sleep(2500)
  const open = await page.run('__probe.stop()')
  await page.run('__probe.start()')
  await page.run(`document.querySelector('${CLOSE}').click()`)
  await sleep(1200)
  const close = await page.run('__probe.stop()')
  return { wait, open, close }
}

export async function runScenarios(page, base, { dwell }) {
  const results = { load: await load(page, base) }
  results.carousel = await carousel(page)
  results.cases = {}
  for (const slug of SLUGS) {
    results.cases[slug] = await visit(page, base, slug, dwell)
    if (slug === '1c') results.photo = await modal(page, PHOTO)
    if (slug === 'lm') results.video = await modal(page, VIDEO, true)
  }
  results.heap = await page.heap()
  results.errors = page.traffic.errors
  return results
}
