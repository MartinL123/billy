import { describe, expect, it } from 'vitest'
import { isActivity, lastWeek, testWeek, weekStates, type Tester } from './testWeeks'

const tester = (weeks: number[], startedOn = '2027-02-01'): Tester => ({ email: 'a@exemple.fr', startedOn, weeks })

describe('T-139 : qui revient', () => {
  it('compte les semaines depuis l’accord, et s’arrête après la quatrième', () => {
    expect(testWeek('2027-02-01', '2027-01-31')).toBeUndefined()
    expect(testWeek('2027-02-01', '2027-02-01')).toBe(1)
    expect(testWeek('2027-02-01', '2027-02-07')).toBe(1)
    expect(testWeek('2027-02-01', '2027-02-08')).toBe(2)
    expect(testWeek('2027-02-01', '2027-02-28')).toBe(4)
    expect(testWeek('2027-02-01', '2027-03-01')).toBeUndefined()
  })

  it('passe le changement d’heure sans perdre un jour', () => {
    expect(testWeek('2027-03-22', '2027-03-28')).toBe(1)
    expect(testWeek('2027-03-22', '2027-03-29')).toBe(2)
  })

  it('ouvrir l’app ou recevoir une balade de la Watch ne compte pas', () => {
    expect(isActivity({ type: 'app_open' })).toBe(false)
    expect(isActivity({ type: 'session_start' })).toBe(false)
    expect(isActivity({ type: 'walk_saved', source: 'watch' })).toBe(false)
    expect(isActivity({ type: 'walk_saved', source: 'sortie' })).toBe(true)
    expect(isActivity({ type: 'noted' })).toBe(true)
    expect(isActivity({ type: 'care_done' })).toBe(true)
  })

  it('une semaine n’est vide qu’une fois finie', () => {
    expect(weekStates(tester([1]), '2027-02-16')).toEqual(['active', 'vide', 'en-cours', 'a-venir'])
    expect(weekStates(tester([1, 4]), '2027-03-10')).toEqual(['active', 'vide', 'vide', 'active'])
  })

  it('résume la quatrième semaine, même si les testeurs n’ont pas commencé le même jour', () => {
    const testers = [tester([1, 4]), tester([1, 2]), tester([1], '2027-02-10')]
    expect(lastWeek(testers, '2027-03-01')).toEqual({ active: 1, pending: 1 })
    expect(lastWeek([], '2027-03-01')).toEqual({ active: 0, pending: 0 })
  })
})
