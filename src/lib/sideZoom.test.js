import { describe, it, expect } from 'vitest'
import { sideZoomet, nullstillSideZoom } from './sideZoom.js'

function lagDoc(content) {
  const skrevet = []
  const meta = {
    content,
    getAttribute: () => meta.content,
    setAttribute: (_, v) => { meta.content = v; skrevet.push(v) },
  }
  return { doc: { querySelector: () => meta }, meta, skrevet }
}

describe('sideZoom', () => {
  it('regner bare tydelig zoom som zoomet', () => {
    expect(sideZoomet({ scale: 1 })).toBe(false)
    expect(sideZoomet({ scale: 1.01 })).toBe(false)
    expect(sideZoomet({ scale: 1.6 })).toBe(true)
    expect(sideZoomet(undefined)).toBe(false)
  })

  it('rører ikke viewporten når siden ikke er zoomet', () => {
    const { doc, skrevet } = lagDoc('width=device-width, initial-scale=1.0')
    expect(nullstillSideZoom(doc, { scale: 1 })).toBe(false)
    expect(skrevet).toEqual([])
  })

  it('endrer initial-scale, beholder resten og setter innholdet tilbake', () => {
    const start = 'width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content'
    const { doc, meta, skrevet } = lagDoc(start)
    expect(nullstillSideZoom(doc, { scale: 2.5 })).toBe(true)
    expect(skrevet[0]).toBe('width=device-width, viewport-fit=cover, interactive-widget=resizes-content, initial-scale=1.001, maximum-scale=1.001')
    expect(meta.content).toBe(start)
  })
})
