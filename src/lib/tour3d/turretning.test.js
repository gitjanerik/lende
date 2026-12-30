import { describe, it, expect } from 'vitest'
import { buildRoutingGraph } from '../routing.js'
import { retningFra, medRetningsnavn, kryssvalg, startvalg, snuTur } from './turretning.js'
import { walkFromNode } from './pathWalk.js'

const graf = (...linjer) => buildRoutingGraph(
  linjer.map((coordinates) => ({ coordinates, isomCode: '505' })), { snapM: 2 })
const node = (rg, x, y) => rg.nearestNode([x, y]).id

describe('turretning', () => {
  it('leser retningen et stykke fram, ikke av den første svingen', () => {
    expect(retningFra([[0, 0], [5, 0], [5, -500]])).toBeCloseTo(3.6, 0)
    expect(retningFra([[0, 0], [0, 300]])).toBe(180)
  })

  it('skiller to veier i samme himmelretning', () => {
    expect(medRetningsnavn([{ retning: 0 }, { retning: 20 }, { retning: 180 }]).map((v) => v.navn))
      .toEqual(['nord', 'nord-nordøst', 'sør'])
  })

  it('gir begge veier midt på en sti, og ingen valg i enden', () => {
    const rg = graf([[0, 0], [200, 0], [600, 0]])
    const valg = startvalg(rg, node(rg, 200, 0))
    expect(valg.map((v) => v.navn).sort()).toEqual(['vest', 'øst'])
    expect(valg.find((v) => v.navn === 'øst').lengthM).toBeCloseTo(400)
    expect(startvalg(rg, node(rg, 0, 0))).toEqual([])
  })

  it('gir alle grenene når man starter i et kryss', () => {
    const rg = graf([[0, 0], [300, 0], [600, 0]], [[300, -300], [300, 0], [300, 300]])
    expect(startvalg(rg, node(rg, 300, 0)).map((v) => v.navn).sort()).toEqual(['nord', 'sør', 'vest', 'øst'])
  })

  it('navngir grenene i et kryss underveis, uten veien man kom', () => {
    const rg = graf([[0, 0], [300, 0], [600, 0]], [[300, -300], [300, 0]])
    const tur = walkFromNode(rg, node(rg, 0, 0), { headingXY: [1, 0] })
    expect(kryssvalg(rg, tur.junctions[0]).map((v) => v.navn)).toEqual(['øst', 'nord'])
  })

  it('snur bare det som er gått', () => {
    const t = snuTur({ coordinates: [[0, 0], [100, 0], [200, 0]] }, 0.75)
    expect(t.coordinates).toEqual([[150, 0], [100, 0], [0, 0]])
    expect(t.lengthM).toBe(150)
    expect(snuTur({ coordinates: [[0, 0], [100, 0]] }).coordinates).toEqual([[100, 0], [0, 0]])
  })
})
