import { describe, expect, it } from 'vitest'
import type { Route } from './route'
import { isMonth, monthEnd, monthFacts, monthName, monthStory, monthTeaser, monthToOffer, spread, storyMonths, weekOutside, weightLine, type MonthInput } from './monthStory'

// Lundi 28 décembre 2026.
const TODAY = '2026-12-30'
const walk = (date: string, durationMin?: number) => ({ date, route: { points: [], distanceM: 0, moments: [], durationMin } as unknown as Route })
const outing = (date: string, minutes: number) => ({ date, minutes })

describe('le temps dehors de la semaine', () => {
  it('additionne depuis lundi les sorties notées et les balades', () => {
    expect(weekOutside([walk('2026-12-29', 40)], [outing('2026-12-28', 25), outing('2026-12-27', 90)], TODAY)).toEqual({ time: '1\u00a0h\u00a005', label: 'dehors cette semaine', detail: 'En 2 sorties' })
  })

  it('un lundi sans sortie montre la semaine dernière, jamais « 0 min »', () => {
    expect(weekOutside([], [outing('2026-12-27', 30)], '2026-12-28')).toEqual({ time: '30\u00a0min', label: 'dehors la semaine dernière', detail: 'En une sortie' })
    expect(weekOutside([walk('2026-12-29')], [outing('2026-12-10', 30)], TODAY)).toBeUndefined()
  })
})

const input: MonthInput = {
  rows: [
    { date: '2026-12-29', icon: 'souvenir', title: 'Bain' },
    { date: '2026-12-20', icon: 'etape', title: 'Il s’assoit' },
    { date: '2026-12-02', icon: 'seance', title: 'Séance' },
    { date: '2026-11-30', icon: 'souvenir', title: 'Avant' },
  ],
  walks: [walk('2026-12-05', 30)],
  outings: [outing('2026-12-06', 45), outing('2026-11-06', 45)],
  weights: [{ date: '2026-12-20', kg: 14.1 }, { date: '2026-12-01', kg: 12.4 }],
  entries: [
    { id: 'b', date: '2026-12-29', photos: [{ fileId: 'f2', thumbFileId: 't2' }, { fileId: 'f3', thumbFileId: 't3' }] },
    { id: 'a', date: '2026-12-02', photos: [{ fileId: 'f1', thumbFileId: 't1' }] },
    { id: 'c', date: '2026-11-30', photos: [{ fileId: 'f0', thumbFileId: 't0' }] },
  ],
}

describe('le mois du chien', () => {
  it('résume seulement ce mois', () => {
    const s = monthStory(input, '2026-12')
    expect(s).toMatchObject({ minutes: 75, outings: 2, souvenirs: 1, sessions: 1, steps: ['Il s’assoit'], weight: { from: 12.4, to: 14.1 } })
    expect(s.photos.map((p) => p.fileId)).toEqual(['f1', 'f2'])
    expect(monthFacts(s)).toEqual(['1\u00a0h\u00a015 dehors', '1 souvenir', '1 étape'])
    expect(monthTeaser(s)).toBe('2 photos')
  })

  it('un mois vide n’écrit aucun zéro', () => {
    expect(monthFacts(monthStory(input, '2026-09'))).toEqual([])
  })

  it('propose le mois fini la première semaine, sinon le plus récent', () => {
    const months = storyMonths(input.rows, TODAY)
    expect(months).toEqual(['2026-12', '2026-11'])
    expect(monthToOffer(months, TODAY)).toBe('2026-12')
    expect(monthToOffer(['2027-01', '2026-12'], '2027-01-05')).toBe('2026-12')
    expect(monthToOffer(['2027-01', '2026-12'], '2027-01-08')).toBe('2027-01')
    expect(monthToOffer([], TODAY)).toBeUndefined()
  })

  it('le nom, la fin du mois et l’adresse', () => {
    expect(monthName('2026-12', TODAY)).toBe('Décembre')
    expect(monthName('2026-12', '2027-01-02')).toBe('Décembre 2026')
    expect(monthEnd('2026-12', TODAY)).toBe(TODAY)
    expect(monthEnd('2026-11', TODAY)).toBe('2026-11-30')
    expect(isMonth('2026-13')).toBe(false)
    expect(isMonth('2026-12')).toBe(true)
  })

  it('répartit les photos sur le mois', () => {
    expect(spread([1, 2, 3, 4, 5, 6, 7], 4)).toEqual([1, 3, 5, 7])
    expect(spread([1, 2], 4)).toEqual([1, 2])
  })

  it('le poids', () => {
    expect(weightLine({ from: 12.4, to: 14.1 })).toBe('De 12,4 à 14,1\u00a0kg')
    expect(weightLine({ from: 14, to: 14 })).toBe('14\u00a0kg')
  })
})
