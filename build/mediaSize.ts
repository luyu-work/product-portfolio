import { readFileSync } from 'node:fs'
import type { Plugin } from 'vite'

const QUERY = '?size'

function webpSize(data: Buffer) {
  const format = data.toString('ascii', 12, 16)
  if (format === 'VP8X') return [data.readUIntLE(24, 3) + 1, data.readUIntLE(27, 3) + 1]
  if (format !== 'VP8L') return [data.readUInt16LE(26) & 0x3fff, data.readUInt16LE(28) & 0x3fff]
  const bits = data.readUInt32LE(21)
  return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1]
}

export const mediaSize = (): Plugin => ({
  name: 'media-size',
  enforce: 'pre',
  load(id) {
    if (!id.endsWith(QUERY)) return
    const file = id.slice(0, -QUERY.length)
    this.addWatchFile(file)
    return `export default ${JSON.stringify(webpSize(readFileSync(file)))}`
  },
})
