import { describe, it, expect } from 'vitest'
import { skyggeForskyv, skyggePx } from './modellSkygge.js'
import { solVektor } from './solskygge.js'

describe('skyggeForskyv', () => {
  it('sol i sør gir skygge mot nord, like lang som huset ved 45°', () => {
    const [x, z] = skyggeForskyv(solVektor(180, 45))
    expect(x).toBeCloseTo(0)
    expect(z).toBeCloseTo(-1)
  })
  it('kartlyset fra nordvest gir skygge mot sørøst', () => {
    const [x, z] = skyggeForskyv(solVektor(315, 45))
    expect(x).toBeGreaterThan(0)
    expect(z).toBeGreaterThan(0)
  })
  it('lengden har et tak ved lav sol, og sol under horisonten gir ingen', () => {
    const lengde = (h) => Math.hypot(...skyggeForskyv(solVektor(200, h)))
    expect(lengde(1)).toBeCloseTo(lengde(8))
    expect(lengde(20)).toBeLessThan(lengde(8))
    expect(skyggeForskyv(solVektor(200, -2))).toBeNull()
  })
})

describe('skyggePx', () => {
  it('en meter per piksel på små ark, og aldri over det telefonen tåler', () => {
    expect(skyggePx({ widthM: 2000, heightM: 1500 })).toEqual([2000, 1500])
    expect(skyggePx({ widthM: 8000, heightM: 4000, minneGb: 8 })).toEqual([4096, 2048])
    expect(skyggePx({ widthM: 8000, heightM: 4000, minneGb: 4 })).toEqual([3072, 1536])
    expect(skyggePx({ widthM: 8000, heightM: 4000, minneGb: 8, maksTekstur: 2048 })).toEqual([2048, 1024])
  })
})
