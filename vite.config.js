import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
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

// Gir service workeren lista over filene appen trenger uten nett. 3D og PDF-eksport
// er store og hentes ved bruk, sammen med det bare de trenger.
const HENTES_VED_BRUK = /Viewer3D|tour3d|jspdf|vaerIkoner|geotiff/
function offlineListe() {
  let ut
  return {
    name: 'offline-liste',
    apply: 'build',
    configResolved(c) { ut = c.build.outDir },
    writeBundle(_opts, bunt) {
      const biter = Object.values(bunt).filter((b) => b.type === 'chunk')
      const filer = new Set()
      const ta = (navn) => {
        const bit = bunt[navn]
        if (!bit || filer.has(navn)) return
        filer.add(navn)
        for (const css of bit.viteMetadata?.importedCss ?? []) filer.add(css)
        bit.imports.forEach(ta)
        bit.dynamicImports
          .filter((n) => !HENTES_VED_BRUK.test(bunt[n]?.facadeModuleId ?? n))
          .forEach(ta)
      }
      biter.filter((b) => b.isEntry).forEach((b) => ta(b.fileName))
      for (const navn of Object.keys(bunt)) if (/\.worker-.*\.js$/.test(navn)) filer.add(navn)
      const sti = join(ut, 'sw.js')
      const kilde = readFileSync(sti, 'utf8')
      const tom = 'const APP_FILER = []'
      if (!kilde.includes(tom)) throw new Error(`sw.js mangler «${tom}»`)
      writeFileSync(sti, kilde.replace(tom, `const APP_FILER = ${JSON.stringify([...filer].sort())}`))
    },
  }
}

export default defineConfig({
  base: '/lende/',
  plugins: [vue({ features: { optionsAPI: false } }), tailwindcss(), stripCrossorigin(), offlineListe()],
  server: {
    host: true,
    port: 5173,
  },
})
