// Måler hvor fort appen starter på en midt-på-treet telefon: 4× tregere CPU og
// 1,6 Mbps / 150 ms. Tar flere bygg, så før og etter måles i samme kjøring:
//   npm run maal:lasting -- dist /tmp/dist-for [--runder=5]
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'

const arg = process.argv.slice(2)
const runder = Number(arg.find((a) => a.startsWith('--runder='))?.slice(9) ?? 5)
const mapper = arg.filter((a) => !a.startsWith('--'))
if (!mapper.length) mapper.push('dist')

const TYPER = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.woff2': 'font/woff2',
}
const KOMPRIMERES = /\.(html|js|css|svg|json|webmanifest)$/

// `vite preview` komprimerer ikke, og det gjør GitHub Pages.
function server(rot) {
  const lager = new Map()
  const les = (fil) => {
    if (!lager.has(fil)) {
      const raa = fs.readFileSync(fil)
      lager.set(fil, KOMPRIMERES.test(fil) ? gzipSync(raa) : raa)
    }
    return lager.get(fil)
  }
  return new Promise((ok) => {
    const s = http.createServer((req, res) => {
      const sti = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/lende\//, '/')
      let fil = path.join(rot, path.normalize(sti))
      if (!fs.existsSync(fil) || fs.statSync(fil).isDirectory()) {
        if (path.extname(fil)) { res.writeHead(404).end(); return }
        fil = path.join(rot, 'index.html')
      }
      res.writeHead(200, {
        'content-type': TYPER[path.extname(fil)] ?? 'application/octet-stream',
        ...(KOMPRIMERES.test(fil) ? { 'content-encoding': 'gzip' } : {}),
      }).end(les(fil))
    }).listen(0, () => ok(s))
  })
}

const SIDER = [
  { navn: 'forside', sti: '', klar: '[data-hjem-nytt]' },
  { navn: 'kart', sti: 'kart/vardasen', klar: 'svg.isom-map' },
]

async function maal(nettleser, port, side) {
  const ctx = await nettleser.newContext({
    viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block',
  })
  await ctx.route((u) => u.hostname !== 'localhost', (r) => r.abort())
  const p = await ctx.newPage()
  await p.addInitScript((velger) => {
    window.__lange = 0
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__lange += Math.max(0, e.duration - 50)
    }).observe({ type: 'longtask', buffered: true })
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (e.name === 'first-contentful-paint') window.__fcp = e.startTime
    }).observe({ type: 'paint', buffered: true })
    const sjekk = () => {
      if (document.querySelector(velger)) window.__klar = performance.now()
      else requestAnimationFrame(sjekk)
    }
    requestAnimationFrame(sjekk)
  }, side.klar)
  const cdp = await ctx.newCDPSession(p)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 75e4 / 8,
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await p.goto(`http://localhost:${port}/lende/${side.sti}`, { waitUntil: 'commit' })
  await p.waitForFunction(() => window.__klar && window.__fcp, null, { timeout: 60_000 })
  const ut = await p.evaluate(() => {
    const js = performance.getEntriesByType('resource')
      .filter((r) => r.name.endsWith('.js') && r.responseEnd <= window.__klar)
    return {
      fcp: window.__fcp,
      klar: window.__klar, blokkert: window.__lange,
      jsKb: js.reduce((s, r) => s + r.encodedBodySize, 0) / 1024, jsFiler: js.length,
    }
  })
  await ctx.close()
  return ut
}

const median = (xs) => xs.toSorted((a, b) => a - b)[xs.length >> 1]
const servere = await Promise.all(mapper.map((m) => server(path.resolve(m))))
const nettleser = await chromium.launch({
  executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined,
})
const svar = new Map()
try {
  // Byggene måles annenhver gang, så en travel maskin rammer dem likt.
  for (let r = 0; r < runder; r++) {
    for (const side of SIDER) {
      for (const [i, m] of mapper.entries()) {
        const nokkel = `${side.navn} · ${m}`
        if (!svar.has(nokkel)) svar.set(nokkel, [])
        svar.get(nokkel).push(await maal(nettleser, servere[i].address().port, side))
      }
    }
  }
} finally {
  await nettleser.close()
  for (const s of servere) s.close()
}
console.table(Object.fromEntries([...svar].map(([k, runs]) => [k, {
  'FCP ms': Math.round(median(runs.map((x) => x.fcp))),
  'klar ms': Math.round(median(runs.map((x) => x.klar))),
  'blokkert ms': Math.round(median(runs.map((x) => x.blokkert))),
  'JS kB gzip': Math.round(median(runs.map((x) => x.jsKb))),
  'JS-filer': median(runs.map((x) => x.jsFiler)),
}])))
