import { expect, it } from 'vitest'
import { isOverdue, isPastStep, upcoming } from './events'

it('T-142 · une étape de vie passée n’est ni à faire ni à venir', () => {
  const today = '2026-12-29'
  const six = { type: 'etape', date: '2026-11-13', done: false }
  const year = { type: 'etape', date: '2027-05-13', done: false }
  const care = { type: 'vermifuge', date: '2026-12-27', done: false }
  expect(isOverdue(six, today)).toBe(false)
  expect(isPastStep(six, today)).toBe(true)
  expect(isPastStep(year, today)).toBe(false)
  expect(upcoming([year, six, care], today)).toEqual([care, year])
})
