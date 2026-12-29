import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { addDays } from '../lib/dates'
import { GAME_MOMENTS, gameOfDay, GAMES, gamesOf } from './games'

/** Les dessins existants, lus dans le fichier : l’importer lancerait Firebase. */
const DRAWN = readFileSync(`${__dirname}/../features/training/Illustration.tsx`, 'utf8')
const hasScene = (scene: string) => new RegExp(`^  '?${scene}'?: \\(`, 'm').test(DRAWN)

const texts = (g: (typeof GAMES)[number]) => [g.name, g.needs, g.why, ...g.steps, g.easier, g.harder, g.caution ?? '']

describe('idées de jeux (T-147)', () => {
  it('chaque jeu est complet : étapes, plus facile, plus difficile, source, dessin', () => {
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(GAMES.length)
    for (const g of GAMES) {
      expect(g.steps.length, g.id).toBeGreaterThanOrEqual(3)
      expect(g.steps.length, g.id).toBeLessThanOrEqual(4)
      expect(g.minutes, g.id).toBeLessThanOrEqual(15)
      expect(g.source.url, g.id).toMatch(/^https:\/\//)
      expect(hasScene(g.scene), `${g.id} : ${g.scene}`).toBe(true)
      for (const t of [g.easier, g.harder, g.why, ...g.steps]) expect(t, g.id).toMatch(/[.!?…»]$/)
    }
  })

  it('au moins 8 jeux à chaque moment', () => {
    for (const m of GAME_MOMENTS) expect(gamesOf(m.id).length, m.id).toBeGreaterThanOrEqual(8)
  })

  it('ne demande jamais de rapprocher le chien de ce qui l’inquiète', () => {
    for (const g of GAMES) expect(texts(g).join(' '), g.id).not.toMatch(/réduire la distance|plus près|se rapprocher du|approche-toi/i)
  })

  it('propose un jeu du jour, différent d’un jour à l’autre, jamais un jeu à préparer', () => {
    const days = Array.from({ length: 60 }, (_, i) => addDays('2026-12-29', i))
    const picked = days.map((d) => gameOfDay(d))
    for (const [i, g] of picked.entries()) {
      expect(g.onDemand).toBeFalsy()
      if (i) expect(g.id).not.toBe(picked[i - 1]!.id)
    }
    expect(new Set(picked.map((g) => g.id)).size).toBe(GAMES.filter((g) => !g.onDemand).length)
    for (const d of days) expect(gameOfDay(d, true).moment).toBe('calme')
  })
})
