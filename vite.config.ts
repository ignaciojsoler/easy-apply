import { defineConfig } from 'vite'
import { svelte, vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import webExtension from 'vite-plugin-web-extension'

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
