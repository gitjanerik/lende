// Flis-format for bakte ruter fra Turrutebasen (fotruter og skiløyper).
// Geometrien er kodet som i n50StiPakke; i tillegg bærer hver linje rutenavn
// og vedlikeholdsansvarlig gjennom en strengtabell per flis.
import { Skriver, Leser, KVANT } from './n50StiPakke.js'

export const MAGIC = 0x54555252          // 'TURR'
export const VERSJON = 1

// Rekkefølgen ER kodingen. Utvid bakerst.
export const TYPER = Object.freeze(['fot', 'ski'])
const MERKET_BIT = 0x10
const BAT_BIT = 0x20
const LYS_BIT = 0x40

const koder = new TextEncoder()
const dekoder = new TextDecoder()

export function kodeTurruteFlis(linjer) {
  const gyldige = (linjer ?? []).filter(l =>
    TYPER.includes(l.type) && Array.isArray(l.geometry) && l.geometry.length >= 2)
  const tabell = new Map()
  const indeks = (tekst) => {
    if (!tekst) return 0
    let i = tabell.get(tekst)
    if (!i) tabell.set(tekst, (i = tabell.size + 1))
    return i
  }
  const hoder = gyldige.map(l => [indeks(l.navn), indeks(l.ansvarlig)])
  const s = new Skriver()
  s.varint(MAGIC); s.u8(VERSJON)
  s.varint(tabell.size)
  for (const tekst of tabell.keys()) {
    const b = koder.encode(tekst)
    s.varint(b.length)
    for (const byte of b) s.u8(byte)
  }
  s.varint(gyldige.length)
  gyldige.forEach((l, n) => {
    s.u8(TYPER.indexOf(l.type) | (l.merket ? MERKET_BIT : 0) | (l.bat ? BAT_BIT : 0) | (l.lys ? LYS_BIT : 0))
    s.varint(hoder[n][0]); s.varint(hoder[n][1])
    s.varint(l.geometry.length)
    let fLat = 0, fLon = 0
    for (const p of l.geometry) {
      const qLat = Math.round(p.lat * KVANT), qLon = Math.round(p.lon * KVANT)
      s.svarint(qLat - fLat); s.svarint(qLon - fLon)
      fLat = qLat; fLon = qLon
    }
  })
  return s.ferdig()
}

export function lesTurruteFlis(bytes) {
  const l = new Leser(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes))
  if (l.varint() !== MAGIC) throw new Error('Ikke en turrute-flis')
  const v = l.u8()
  if (v !== VERSJON) throw new Error(`Ukjent turrute-versjon ${v} (venter ${VERSJON})`)
  const tabell = [null]
  for (let i = l.varint(); i > 0; i--) {
    const n = l.varint()
    tabell.push(dekoder.decode(l.buf.subarray(l.n, l.n + n)))
    l.n += n
  }
  const ut = []
  for (let i = l.varint(); i > 0; i--) {
    const b = l.u8()
    const navn = tabell[l.varint()] ?? null
    const ansvarlig = tabell[l.varint()] ?? null
    const geometry = []
    let fLat = 0, fLon = 0
    for (let j = l.varint(); j > 0; j--) {
      fLat += l.svarint(); fLon += l.svarint()
      geometry.push({ lat: fLat / KVANT, lon: fLon / KVANT })
    }
    // En type denne klienten ikke kjenner droppes — den skal ikke bli en fotrute.
    const type = TYPER[b & 0x0f]
    if (!type) continue
    ut.push({
      type, merket: !!(b & MERKET_BIT), bat: !!(b & BAT_BIT), lys: !!(b & LYS_BIT),
      navn, ansvarlig, geometry,
    })
  }
  return ut
}
