import { basename } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { seoPlugin } from './vite.seo.ts'

export default defineConfig({
  plugins: [react(), seoPlugin()],
  css: {
    modules: {
      generateScopedName: (name, filename) => `${basename(filename).split('.')[0]}__${name}`,
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
})
