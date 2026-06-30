import { defineConfig } from 'vite'
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import webExtension from 'vite-plugin-web-extension'
import { copyFileSync, existsSync, mkdirSync } from 'fs'
import { resolve } from 'path'

function copyPdfWorker() {
  return {
    name: 'copy-pdf-worker',
    closeBundle() {
      const src = resolve('node_modules/pdfjs-dist/build/pdf.worker.min.mjs')
      const destDir = resolve('dist')
      const dest = resolve(destDir, 'pdf.worker.min.js')
      if (!existsSync(destDir)) mkdirSync(destDir, { recursive: true })
      copyFileSync(src, dest)
    },
  }
}

export default defineConfig({
  plugins: [
    svelte({ preprocess: vitePreprocess() }),
    webExtension({
      manifest: 'public/manifest.json',
      additionalInputs: [
        'src/content/content.ts',
        'src/background/background.ts',
      ],
      disableAutoLaunch: true,
    }),
    copyPdfWorker(),
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    minify: false,
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production'),
  },
})
