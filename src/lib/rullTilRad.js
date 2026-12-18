// Ruller nærmeste rulleflate så `el` står helt synlig, og gjør ingenting om den
// alt gjør det. Ikke `scrollIntoView`: den ruller også MapViews rot, som er
// `overflow-hidden` men kan rulles programmatisk (lende-pilene, v6.5.48).
// Skuff-kroppen bærer `zoom`, så skjerm-deltaet deles på forholdet mellom boks
// og layout før det blir `scrollTop`.
export function rullTilRad(el, luft = 8) {
  let p = el?.parentElement
  while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY)) p = p.parentElement
  if (!p) return
  const r = el.getBoundingClientRect(), q = p.getBoundingClientRect()
  const k = (p.offsetHeight && q.height / p.offsetHeight) || 1
  const over = (q.top - r.top) / k
  const under = (r.bottom - q.bottom) / k
  if (over > 0) p.scrollTop -= over + luft
  else if (under > 0) p.scrollTop += Math.min(under + luft, -over - luft)
}
