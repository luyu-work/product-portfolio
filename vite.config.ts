import { basename } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { seo } from './build/seo'

const BASE = '/product-portfolio/'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? BASE : '/',
  plugins: [react(), seo()],
  css: {
    modules: {
      generateScopedName: (name, filename) => `${basename(filename).split('.')[0]}__${name}`,
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
}))
