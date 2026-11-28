import { basename } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      generateScopedName: (name, filename) => `${basename(filename).split('.')[0]}__${name}`,
    },
  },
  build: {
    assetsInlineLimit: 0,
  },
})
