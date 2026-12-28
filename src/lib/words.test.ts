import { describe, expect, it } from 'vitest'
import { splitLast } from './words'

describe('splitLast', () => {
  it('sépare le dernier mot', () => {
    expect(splitLast('Le rappel ping-pong')).toEqual(['Le rappel ', 'ping-pong', ''])
    expect(splitLast('Antiparasitaire')).toEqual(['', 'Antiparasitaire', ''])
  })
  it('laisse la ponctuation hors du soulignement', () => {
    expect(splitLast('Par quoi commencer\u00a0?')).toEqual(['Par quoi ', 'commencer', '\u00a0?'])
  })
})
