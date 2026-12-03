import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const CANDIDATES = [
  process.env.CHROME_PATH,
  `${process.env.ProgramFiles}\\Google\\Chrome\\Application\\chrome.exe`,
  `${process.env['ProgramFiles(x86)']}\\Google\\Chrome\\Application\\chrome.exe`,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
]

async function debugAddress(profile) {
  const file = join(profile, 'DevToolsActivePort')
  for (let attempt = 0; attempt < 200; attempt++) {
    if (existsSync(file)) {
      const [port, path] = readFileSync(file, 'utf8').trim().split('\n')
      if (path) return `ws://127.0.0.1:${port}${path}`
    }
    await sleep(50)
  }
  throw new Error('Chrome did not start')
}

function connect(address) {
  const socket = new WebSocket(address)
  const pending = new Map()
  const handlers = new Map()
  let id = 0
  socket.addEventListener('message', ({ data }) => {
    const message = JSON.parse(data)
    if (message.method) return handlers.get(message.method)?.(message.params)
    const waiting = pending.get(message.id)
    pending.delete(message.id)
    if (message.error) waiting?.reject(new Error(message.error.message))
    else waiting?.resolve(message.result)
  })
  const send = (method, params = {}, sessionId) =>
    new Promise((resolve, reject) => {
      pending.set(++id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params, sessionId }))
    })
  const ready = new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve)
    socket.addEventListener('error', reject)
  })
  return { ready, send, on: (method, handler) => handlers.set(method, handler), close: () => socket.close() }
}

export async function launch({ headed, gpu }) {
  const executable = CANDIDATES.find((path) => path && existsSync(path))
  if (!executable) throw new Error('Chrome not found, set CHROME_PATH')
  const profile = mkdtempSync(join(tmpdir(), 'perf-'))
  const graphics = gpu ? ['--enable-gpu', '--ignore-gpu-blocklist', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])] : ['--disable-gpu']
  const flags = ['--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', '--mute-audio', '--autoplay-policy=no-user-gesture-required', ...graphics, ...(headed ? [] : ['--headless=new']), 'about:blank']
  const child = spawn(executable, flags, { stdio: 'ignore' })
  const link = connect(await debugAddress(profile))
  await link.ready
  const { targetId } = await link.send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await link.send('Target.attachToTarget', { targetId, flatten: true })

  const close = async () => {
    await link.send('Browser.close').catch(() => {})
    link.close()
    child.kill()
    await sleep(500)
    try {
      rmSync(profile, { recursive: true, force: true })
    } catch {}
  }

  return { send: (method, params) => link.send(method, params, sessionId), on: link.on, close }
}
