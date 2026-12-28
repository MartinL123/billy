import { describe, expect, it } from 'vitest'
import { postcardFileName } from './postcard'
import { canShareEntry, cardTitle, firstSentence, wrapLines } from './souvenirCard'

describe('carte souvenir (T-143)', () => {
  it('garde la première phrase, pas la suite', () => {
    expect(firstSentence('Premier bain dans la rivière. Il a hésité.')).toBe('Premier bain dans la rivière.')
    expect(firstSentence('Il a nagé\u00a0! Encore une fois')).toBe('Il a nagé\u00a0!')
    expect(firstSentence('Il pèse 12.5 kg ce matin')).toBe('Il pèse 12.5 kg ce matin')
    expect(firstSentence('  Une balade\nchez le vétérinaire')).toBe('Une balade')
    expect(firstSentence('')).toBe('')
  })

  it('donne l’âge du jour du souvenir, pas celui d’aujourd’hui', () => {
    expect(cardTitle('Billy', '2026-05-13', '2026-12-25')).toBe('Billy, 7 mois')
    expect(cardTitle('Billy', '2026-05-13', '2027-07-20')).toBe('Billy, 1 an et 2 mois')
  })

  it('sans naissance connue, ou avant elle, le nom seul', () => {
    expect(cardTitle('Rex', '', '2026-12-25')).toBe('Rex')
    expect(cardTitle('Rex', undefined, '2026-12-25')).toBe('Rex')
    expect(cardTitle('Rex', '2026-05-13', '2026-05-01')).toBe('Rex')
    expect(cardTitle(' ', '', '2026-12-25')).toBe('')
  })

  it('coupe en lignes, sans jamais dépasser la largeur ni le nombre de lignes', () => {
    const measure = (t: string) => t.length
    expect(wrapLines('un deux trois', 8, 2, measure)).toEqual(['un deux', 'trois'])
    expect(wrapLines('un deux trois quatre', 8, 2, measure)).toEqual(['un deux', 'trois…'])
    expect(wrapLines('Ça va\u00a0? Oui', 6, 2, measure)).toEqual(['Ça', 'va\u00a0?…'])
    expect(wrapLines('anticonstitutionnellement', 10, 1, measure)).toEqual(['anticonst…'])
    expect(wrapLines('', 10, 2, measure)).toEqual([])
  })

  it('une photo ou une phrase, mais pas une balade', () => {
    expect(canShareEntry({ text: 'Il a nagé', photos: [] })).toBe(true)
    expect(canShareEntry({ text: '', photos: [{}] })).toBe(true)
    expect(canShareEntry({ text: ' ', photos: [] })).toBe(false)
    expect(canShareEntry({ text: 'Bords de Seine', photos: [{}], route: {} })).toBe(false)
  })

  it('nomme le fichier sans accent', () => {
    expect(postcardFileName('2026-12-25', 'souvenir')).toBe('souvenir-25-decembre-2026.jpg')
  })
})
