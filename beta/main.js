import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/inter/wght-italic.css'
import { listMaps } from '../src/lib/mapStorage.js'
import { apneKart, INNEBYGDE } from './visning.js'

const $ = (id) => document.getElementById(id)
const dato = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'short', year: 'numeric' })

let apen = null
let tur = 0

function metaLinje(m) {
  const deler = []
  const u = m.utmBbox
  if (u) {
    const km = (v) => (Math.round(v / 100) / 10).toLocaleString('nb-NO')
    deler.push(`${km(u.maxE - u.minE)} × ${km(u.maxN - u.minN)} km`)
  }
  if (m.opprettet) deler.push(dato.format(m.opprettet))
  return deler.join(' · ')
}

function rad({ id, navn }, meta) {
  const li = document.createElement('li')
  const lenke = document.createElement('a')
  lenke.href = `#/kart/${encodeURIComponent(id)}`
  const tittel = document.createElement('span')
  tittel.className = 'kartliste__navn'
  tittel.textContent = navn || 'Uten navn'
  const under = document.createElement('span')
  under.className = 'kartliste__meta'
  under.textContent = meta
  lenke.append(tittel, under)
  li.append(lenke)
  return li
}

async function visListe() {
  let lagrede = []
  try {
    lagrede = (await listMaps()).filter((m) => !m.isAuto)
  } catch (feil) {
    console.warn('Kunne ikke lese lagrede kart', feil)
  }
  $('kartliste').replaceChildren(
    ...lagrede.map((m) => rad(m, metaLinje(m))),
    ...Object.values(INNEBYGDE).map((m) => rad(m, 'Demokart')),
  )
  $('liste-tom').hidden = lagrede.length > 0
}

async function rute() {
  const treff = /^#\/kart\/([^?]+)(?:\?(.*))?$/.exec(location.hash)
  const denne = ++tur
  apen?.lukk()
  apen = null
  if (!treff) {
    $('kart').hidden = true
    $('liste').hidden = false
    document.title = 'Lende beta'
    return visListe()
  }
  $('liste').hidden = true
  $('kart').hidden = false
  $('laster').hidden = false
  $('laster').firstElementChild.hidden = false
  $('laster-tekst').textContent = 'Åpner kartet …'
  try {
    const visning = await apneKart(decodeURIComponent(treff[1]), {
      alt: new URLSearchParams(treff[2] ?? '').has('alt'),
    })
    if (denne !== tur) return visning.lukk()
    apen = visning
    $('kartflate').focus({ preventScroll: true })
  } catch (feil) {
    console.error(feil)
    if (denne !== tur) return
    $('laster').hidden = false
    $('laster').firstElementChild.hidden = true
    $('laster-tekst').replaceChildren(`${feil.message || 'Kartet kunne ikke åpnes.'} `, Object.assign(
      document.createElement('a'), { href: '#/', textContent: 'Tilbake til lista' }))
  }
}

// Safari sender egne gest-hendelser og zoomer hele sida uten denne.
addEventListener('gesturestart', (e) => e.preventDefault())
addEventListener('hashchange', rute)
rute()
