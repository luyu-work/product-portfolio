const CATEGORIES = ['benchmark', 'cc', 'devtools.timeline', 'disabled-by-default-devtools.timeline']

const total = (events, name) => Math.round(events.filter((event) => event.name === name && event.ph === 'X').reduce((sum, event) => sum + (event.dur ?? 0), 0) / 1000)

const reporter = (event) => event.args?.chrome_frame_reporter ?? event.args?.frame_reporter

function summarize(events) {
  const states = events.filter((event) => event.name === 'PipelineReporter' && reporter(event)).map((event) => reporter(event).state)
  return {
    lost: states.filter((state) => state === 'STATE_DROPPED').length,
    shown: states.filter((state) => state?.startsWith('STATE_PRESENTED')).length,
    raster: total(events, 'RasterTask'),
    decode: total(events, 'ImageDecodeTask') || total(events, 'Decode Image'),
    layout: total(events, 'Layout') + total(events, 'UpdateLayoutTree'),
    paint: total(events, 'Paint'),
  }
}

export function createTracer(chrome) {
  let events = []
  let complete = () => {}
  chrome.on('Tracing.dataCollected', ({ value }) => events.push(...value))
  chrome.on('Tracing.tracingComplete', () => complete())

  return {
    async start() {
      events = []
      await chrome.send('Tracing.start', { traceConfig: { includedCategories: CATEGORIES } })
    },
    async stop() {
      const done = new Promise((resolve) => (complete = resolve))
      await chrome.send('Tracing.end')
      await done
      return summarize(events)
    },
  }
}
