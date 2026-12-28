import { describe, expect, it } from 'vitest'
import { careOfDay, comingLine, comingShort, isFresh, likelySlot, openSlots, outingsNote, plannedLong, plannedShort } from './home'

const TODAY = '2026-12-28' // un lundi
const care = (date: string, more: object = {}) => ({ date, done: false, type: 'vermifuge', ...more })

describe('Aujourd’hui (T-136)', () => {
  it('un seul soin : le plus ancien à faire, sinon le prochain de la semaine, jamais une étape de vie', () => {
    const late = care('2026-12-20')
    const soon = care('2027-01-02')
    expect(careOfDay([soon, care('2026-12-26'), late], TODAY)).toBe(late)
    expect(careOfDay([care('2026-12-29', { type: 'etape' }), soon], TODAY)).toBe(soon)
    expect(careOfDay([care('2027-01-20')], TODAY)).toBeUndefined()
    expect(careOfDay([care('2026-12-20', { done: true })], TODAY)).toBeUndefined()
  })

  it('les dates se disent simplement, sans jamais parler de retard', () => {
    expect(plannedShort('2026-12-26', TODAY)).toBe('Prévu samedi')
    expect(plannedShort(TODAY, TODAY)).toBe('Prévu aujourd’hui')
    expect(plannedShort('2026-12-03', TODAY)).toBe('Prévu le 3 décembre')
    expect(plannedShort('2027-01-20', TODAY)).toBe('Prévu le 20 janvier')
    expect(plannedShort('2027-10-20', TODAY)).toBe('Prévu le 20 octobre 2027')
    expect(plannedLong('2026-12-26', TODAY)).toBe('Prévu samedi 26 décembre')
    expect(comingLine({ date: '2027-01-03' }, TODAY)).toBe('3 janvier, dans 6\u00a0jours')
    expect(comingShort({ date: '2027-01-03' }, TODAY)).toBe('Dans 6\u00a0jours')
    expect(comingShort({ date: '2026-12-29', time: '10:30' }, TODAY)).toMatch(/^Demain à 10.h.30$/)
    expect(comingLine({ date: '2026-12-30', time: '10:30' }, TODAY)).toMatch(/^30 décembre à 10.h.30$/)
  })

  it('la note à côté de « Ses sorties »', () => {
    expect(outingsNote(true, 25)).toBe('Toutes notées')
    expect(outingsNote(false, 25)).toBe('25\u00a0min conseillées')
    expect(outingsNote(false, 0)).toBe('Juste ses besoins')
    expect(outingsNote(false, undefined)).toBe('')
  })

  it('un compte est neuf tant que rien n’est noté ni fait', () => {
    expect(isFresh({ walks: [{ done: {} }], entries: [], quests: [{ done: false }] })).toBe(true)
    expect(isFresh({ walks: [{ done: { matin: 'x' } }], entries: [], quests: [] })).toBe(false)
    expect(isFresh({ walks: [], entries: [{}], quests: [] })).toBe(false)
    expect(isFresh({ walks: [], entries: [], quests: [{ done: true }] })).toBe(false)
  })

  it('noter une sortie depuis le Journal : aujourd’hui et hier, la plus probable d’abord', () => {
    const open = openSlots([{ date: TODAY, done: { matin: 'x' } }, { date: '2026-12-27', done: { matin: 'x', midi: 'x' } }], TODAY)
    expect(open.map((o) => o.label)).toEqual(['Midi', 'Soir', 'Hier soir'])
    const times = { matin: '08:00', midi: '13:00', soir: '19:00' }
    expect(likelySlot(open, TODAY, times, '14:00')).toBe(0)
    expect(likelySlot(open, TODAY, times, '20:00')).toBe(1)
    expect(likelySlot(open, TODAY, times, '07:00')).toBe(0)
  })
})
