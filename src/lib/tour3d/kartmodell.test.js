import { describe, it, expect } from 'vitest'
import { delISkogruter, synligTilM } from './kartmodell.js'

describe('skogrutene', () => {
  const tre = (x, y) => [x, y, 1, 0]
  it('legger hvert tre i nøyaktig én rute, også på kanten', () => {
    const traer = new Float32Array([...tre(0, 0), ...tre(999, 999), ...tre(1000, 1000), ...tre(10, 990)])
    const ruter = delISkogruter(traer, 1000, 1000, 10)
    expect(ruter.flat().sort()).toEqual([0, 1, 2, 3])
    expect(ruter).toHaveLength(3)
  })
  it('høyere trær og smalere synsfelt synes lenger unna', () => {
    expect(synligTilM(40, 1.57)).toBeGreaterThan(synligTilM(20, 1.57))
    expect(synligTilM(20, 1.92)).toBeGreaterThan(synligTilM(20, 1.57))
  })
})
