// Et lite byggesett for husmodeller: flater i [u, v, moh], samlet i én buffer for
// formen og én for detaljene, som bare tegnes når man er nær nok til å se dem.

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
const kryss = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l) }

export function byggesett() {
  const form = { pos: [], nor: [], col: [] }
  const detalj = { pos: [], nor: [], col: [] }

  /** Konveks flate. Normalen følger høyrehåndsregelen, så hjørnene går mot klokka sett utenfra. */
  const flate = (p, f, ut = form) => {
    const n = norm(kryss(minus(p[1], p[0]), minus(p[2], p[0])))
    const c = rgb(f)
    for (let i = 1; i < p.length - 1; i++) {
      for (const q of [p[0], p[i], p[i + 1]]) { ut.pos.push(...q); ut.nor.push(...n); ut.col.push(...c) }
    }
  }
  /** Vegger rundt et omriss mot klokka. `topp` er et tall, eller én høyde per hjørne. */
  const vegger = (r, h0, topp, f, ut) => r.forEach((a, i) => {
    const j = (i + 1) % r.length, b = r[j]
    const ta = topp[i] ?? topp, tb = topp[j] ?? topp
    flate([[...a, h0], [...b, h0], [...b, tb], [...a, ta]], f, ut)
  })
  const firkant = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
  /** Kloss med flatt eller skrått tak. Omrisset må være konvekst. */
  const prisme = (r, h0, topp, vegg, tak = vegg, ut = form) => {
    vegger(r, h0, topp, vegg, ut)
    flate(r.map((p, i) => [...p, topp[i] ?? topp]), tak, ut)
  }
  const kloss = (u0, v0, u1, v1, h0, h1, vegg, tak, ut) => prisme(firkant(u0, v0, u1, v1), h0, h1, vegg, tak, ut)
  /** Valmtak med møne langs u. `valm` er hvor langt inn mønet slutter, 0 gir gavl. */
  const valmtakU = (u0, v0, u1, v1, h0, h1, f, { valm = [0, 0], gavl = f } = {}) => {
    const m = (v0 + v1) / 2, a = [u0 + valm[0], m, h1], b = [u1 - valm[1], m, h1]
    flate([[u0, v0, h0], [u1, v0, h0], b, a], f)
    flate([[u1, v1, h0], [u0, v1, h0], a, b], f)
    flate([[u1, v0, h0], [u1, v1, h0], b], valm[1] ? f : gavl)
    flate([[u0, v1, h0], [u0, v0, h0], a], valm[0] ? f : gavl)
  }
  const valmtakV = (u0, v0, u1, v1, h0, h1, f, { valm = [0, 0], gavl = f } = {}) => {
    const m = (u0 + u1) / 2, a = [m, v0 + valm[0], h1], b = [m, v1 - valm[1], h1]
    flate([[u1, v0, h0], [u1, v1, h0], b, a], f)
    flate([[u0, v1, h0], [u0, v0, h0], a, b], f)
    flate([[u0, v0, h0], [u1, v0, h0], a], valm[0] ? f : gavl)
    flate([[u1, v1, h0], [u0, v1, h0], b], valm[1] ? f : gavl)
  }
  /** Rund søyle eller stang. */
  const soyle = (u, v, r, h0, h1, f, { kanter = 8, r1 = r, ut = form } = {}) => {
    for (let i = 0; i < kanter; i++) {
      const a = (i / kanter) * Math.PI * 2, b = ((i + 1) / kanter) * Math.PI * 2
      flate([[u + Math.cos(a) * r, v + Math.sin(a) * r, h0], [u + Math.cos(b) * r, v + Math.sin(b) * r, h0],
        [u + Math.cos(b) * r1, v + Math.sin(b) * r1, h1], [u + Math.cos(a) * r1, v + Math.sin(a) * r1, h1]], f, ut)
    }
  }
  /**
   * Ruter på en vegg fra a til b (utsiden til høyre når man går), i rader.
   * @param {Array<[number, number]>} rader  [underkant, overkant] i moh
   */
  const vinduer = (a, b, rader, { antall, bredde, farge = '#39424c', kant = null, marg = 1, lofte = 0.12, ut = detalj }) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]]
    const p = (s, h, l) => [a[0] + d[0] * s + n[0] * l, a[1] + d[1] * s + n[1] * l, h]
    const rute = (s0, s1, h0, h1, f, l) => flate([p(s0, h0, l), p(s1, h0, l), p(s1, h1, l), p(s0, h1, l)], f, ut)
    const steg = (L - 2 * marg) / antall
    for (const [h0, h1] of rader) {
      for (let i = 0; i < antall; i++) {
        const m = marg + steg * (i + 0.5)
        if (kant) rute(m - bredde / 2 - 0.25, m + bredde / 2 + 0.25, h0 - 0.25, h1 + 0.35, kant, lofte)
        rute(m - bredde / 2, m + bredde / 2, h0, h1, farge, kant ? lofte * 2 : lofte)
      }
    }
  }
  return { form, detalj, flate, vegger, prisme, kloss, firkant, valmtakU, valmtakV, soyle, vinduer }
}
