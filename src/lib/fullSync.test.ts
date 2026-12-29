import { describe, expect, it } from 'vitest'
import { FULL_EVERY, needsFull, parseFullSync, RECENT_DAYS, recentSince } from './fullSync'

describe('lire moins à l’ouverture (T-135)', () => {
  it('relit tout la première fois, puis une fois par semaine', () => {
    expect(needsFull(undefined, '2026-12-29')).toBe(true)
    expect(needsFull({ on: '2026-12-29', count: 3 }, '2026-12-29')).toBe(false)
    expect(needsFull({ on: '2026-12-23', count: 3 }, '2026-12-29')).toBe(false)
    expect(needsFull({ on: '2026-12-22', count: 3 }, '2026-12-29')).toBe(true)
  })
  it('relit tout si l’horloge est revenue en arrière', () => {
    expect(needsFull({ on: '2027-01-02', count: 3 }, '2026-12-29')).toBe(true)
  })
  it('écoute plus de jours qu’il n’en passe entre deux relectures', () => {
    expect(RECENT_DAYS).toBeGreaterThan(FULL_EVERY)
    expect(recentSince('2026-12-29')).toBe('2026-12-15')
  })
  it('ignore une marque abîmée', () => {
    for (const raw of [null, '', '{', '{"on":3}', '{"on":"hier","count":1}']) expect(parseFullSync(raw)).toBeUndefined()
    expect(parseFullSync('{"on":"2026-12-29","count":12}')).toEqual({ on: '2026-12-29', count: 12 })
  })
})
