import { writeFileSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { launch } from './chrome.mjs'
import { networks, openPage } from './page.mjs'
import { runScenarios } from './scenarios.mjs'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    cpu: { type: 'string', default: '1' },
    net: { type: 'string', default: 'none' },
    width: { type: 'string' },
    height: { type: 'string' },
    dwell: { type: 'string', default: '600' },
    mobile: { type: 'boolean', default: false },
    'no-gpu': { type: 'boolean', default: false },
    headed: { type: 'boolean', default: false },
    out: { type: 'string' },
  },
})

const [url = 'http://localhost:4173/product-portfolio/'] = positionals
const base = url.endsWith('/') ? url : `${url}/`
const settings = {
  cpu: Number(values.cpu),
  net: values.net,
  mobile: values.mobile,
  width: Number(values.width ?? (values.mobile ? 360 : 1536)),
  height: Number(values.height ?? (values.mobile ? 740 : 740)),
}

if (settings.net !== 'none' && !networks.includes(settings.net)) throw new Error(`--net: ${['none', ...networks].join(', ')}`)

const chrome = await launch({ headed: values.headed, gpu: !values['no-gpu'] })
try {
  const results = await runScenarios(await openPage(chrome, settings), base, { dwell: Number(values.dwell) })
  const { load, carousel, cases, photo, video, heap, errors } = results
  console.log(`${base}  cpu x${settings.cpu}  net ${settings.net}  ${settings.width}x${settings.height}${settings.mobile ? ' touch' : ''}`)
  console.log(`GPU ${load.renderer}`)
  console.log(`load  ready ${load.ready}ms  FCP ${load.fcp}ms  LCP ${load.lcp}ms  CLS ${load.shift}  blocking ${load.blocking}ms  ${load.megabytes}MB in ${load.requests} requests`)
  const rows = {
    'carousel intro': carousel.intro,
    'carousel arrows': carousel.arrows,
    ...Object.fromEntries(Object.entries(cases).map(([slug, result]) => [`case ${slug} scroll`, result])),
    ...(photo && { 'photo open': photo.open, 'photo close': photo.close }),
    ...(video && { 'video open': { ...video.open, wait: video.wait }, 'video close': video.close }),
  }
  console.table(rows)
  console.log(`JS heap ${heap}MB  errors ${errors.length}`)
  errors.slice(0, 5).forEach((error) => console.log(error))
  if (values.out) writeFileSync(values.out, JSON.stringify({ base, settings, ...results }, null, 2))
} finally {
  await chrome.close()
}
