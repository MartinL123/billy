import { describe, expect, it } from 'vitest'
import { EMPTY_PROGRESS } from './bossProgress'
import { acquiredSteps, lastStepDate, pathSteps } from './learnPath'

const states = (level: number) => pathSteps(level).map((s) => s.state)
const lines = (level: number) => pathSteps(level).map((s) => s.line?.done)

describe('le chemin d’Apprendre', () => {
  it('le chien est sur l’étape en cours, la dernière est le but', () => {
    expect(states(0)).toEqual(['ici', 'ensuite', 'ensuite', 'ensuite', 'but'])
    expect(states(2)).toEqual(['acquise', 'acquise', 'ici', 'ensuite', 'but'])
    expect(lines(2)).toEqual([true, true, false, false, undefined])
  })
  it('tout est acquis : il est arrivé en haut', () => {
    expect(states(5)).toEqual(['acquise', 'acquise', 'acquise', 'acquise', 'ici'])
    expect(lines(5)).toEqual([true, true, true, true, undefined])
  })
  it('monte de bas en haut, et serpente de l’autre côté une piste sur deux', () => {
    expect(pathSteps(1).map((s) => s.y)).toEqual([100, 75, 50, 25, 0])
    expect(pathSteps(1, true)[1]!.x).toBe(100 - pathSteps(1)[1]!.x)
  })
  it('compte toutes les étapes acquises et la date de la dernière', () => {
    expect(acquiredSteps({ rappel: { ...EMPTY_PROGRESS, level: 2 }, calme: { ...EMPTY_PROGRESS, level: 3 }, ville: undefined })).toBe(5)
    expect(lastStepDate([{ kind: 'seance', date: '2026-12-20' }, { kind: 'etape', date: '2026-12-12' }, { kind: 'etape', date: '2026-12-01' }])).toBe('2026-12-12')
    expect(lastStepDate([])).toBeUndefined()
  })
})
