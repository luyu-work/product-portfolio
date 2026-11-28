import { copyFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const BASE = '/product-portfolio/'

const spaFallback = (): Plugin => ({
  name: 'spa-fallback',
  apply: 'build',
  writeBundle({ dir = 'dist' }) {
    copyFileSync(join(dir, 'index.html'), join(dir, '404.html'))
  },
})

export default defineConfig(({ command }) => ({
  base: command === 'build' ? BASE : '/',
  plugins: [react(), spaFallback()],
  css: {
    modules: {
      generateScopedName: (name, filename) => `${basename(filename).split('.')[0]}__${name}`,
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
}))
