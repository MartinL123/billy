import { describe, expect, it } from 'vitest'
import { dayHeading, journalDays, journalFilter, walkStats, walkTitle, type JournalRow } from './journalTab'
import type { Route } from './route'

const TODAY = '2026-12-28'
const row = (key: string, date: string, filter: JournalRow['filter']): JournalRow => ({ key, date, at: 0, filter, icon: 'souvenir', title: key, line: '', to: '/' }) as JournalRow
const route = (more: Partial<Route> = {}): Route => ({ points: [], distanceM: 2100, moments: [], ...more })

describe('le Journal (T-136)', () => {
  it('les anciens filtres de l’adresse marchent toujours', () => {
    expect(journalFilter('balades')).toBe('sorties')
    expect(journalFilter('seances')).toBe('progres')
    expect(journalFilter('souvenirs')).toBe('souvenirs')
    expect(journalFilter(null)).toBe('tout')
    expect(journalFilter('inconnu')).toBe('tout')
  })

  it('les lignes se rangent par jour, filtrées, et la suite se compte', () => {
    const rows = [row('a', TODAY, 'sorties'), row('b', TODAY, 'souvenirs'), row('c', '2026-12-27', 'sorties'), row('d', '2025-12-25', 'sante')]
    const all = journalDays(rows, 'tout', TODAY)
    expect(all.days.map((d) => [d.label, d.rows.length])).toEqual([['Aujourd’hui', 2], ['Hier', 1], [dayHeading('2025-12-25', TODAY), 1]])
    expect(all.days[2]!.label).toMatch(/2025$/)
    const outings = journalDays(rows, 'sorties', TODAY, 1)
    expect(outings.total).toBe(2)
    expect(outings.days).toHaveLength(1)
  })

  it('une balade avec tracé garde son nom et ses chiffres, sans carte', () => {
    expect(walkTitle({ name: 'Bords de Seine', route: route() })).toBe('Bords de Seine')
    expect(walkTitle({ name: 'Balade', route: route() })).toBe('Une sortie')
    expect(walkStats(route({ durationMin: 32 })).map((s) => s.value)).toEqual(['32\u00a0min', '', expect.stringMatching(/^2,1.km$/)])
  })
})
