import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// Custom plugin: Vite adds `crossorigin` attributes to module scripts by
// default. That breaks module loading on Android Chrome when served from
// GitHub Pages (which doesn't send CORS headers). Strip them from the
// generated HTML.
function stripCrossorigin() {
  return {
    name: 'strip-crossorigin',
    transformIndexHtml(html) {
      return html.replace(/ crossorigin(=".*?")?/g, '')
    },
  }
}

export default defineConfig({
  base: '/lende/',
  plugins: [vue(), tailwindcss(), stripCrossorigin()],
  build: {
    rollupOptions: {
      // Betaen (beta/) er en egen side uten Vue og Tailwind, bygget ved siden av appen.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        beta: fileURLToPath(new URL('./beta/index.html', import.meta.url)),
      },
    },
  },
  server: {
    host: true,
    port: 5173,
  },
})
