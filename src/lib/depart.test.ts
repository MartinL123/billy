import { describe, expect, it } from 'vitest'
import { SKILLS } from '../content/phrases'
import { bravoLine } from './bravo'
import { START_CHOICES, startSkills } from './depart'
import { withoutMap } from './mapPanel'
import { dailyQuest } from './quest'

describe('le départ en trois questions (T-136)', () => {
  it('chaque choix donne trois compétences qui existent, « Je ne sais pas » laisse Flair proposer', () => {
    for (const { value } of START_CHOICES) {
      const skills = startSkills(value)
      if (value === 'conseil') expect(skills).toBeUndefined()
      else {
        expect(new Set(skills).size).toBe(3)
        for (const id of skills!) expect(SKILLS.some((s) => s.id === id)).toBe(true)
      }
    }
  })

  it('la première mission porte sur ce choix, et reste la même le lendemain tant qu’elle n’est pas faite', () => {
    const base = { active: startSkills('rappel')!, progress: {}, moments: [], first: true, rests: [] }
    for (const today of ['2026-12-28', '2026-12-29', '2027-01-02']) {
      const quest = dailyQuest({ ...base, today })
      expect(quest.kind).toBe('exercice')
      expect(quest.bossId).toBe('lien')
      expect(quest.planned?.exercise.id).toBe('prenom')
    }
    expect(dailyQuest({ ...base, active: startSkills('laisse')!, today: '2026-12-28' }).bossId).toBe('laisse')
  })
})

describe('la fin de mission (T-136)', () => {
  it('dit ce qu’il reste, en comptant aujourd’hui', () => {
    const goal = (done: number) => ({ done, needed: 3, target: 1 })
    expect(bravoLine(goal(0), undefined, 'Billy')).toBe('Encore deux fois comme ça, et Billy passe à l’étape suivante.')
    expect(bravoLine(goal(1), 'super', 'Billy')).toBe('Encore une fois comme ça, et Billy passe à l’étape suivante.')
    expect(bravoLine(goal(2), 'bien', 'Billy')).toMatch(/Billy passe à l’étape suivante\.$/)
    expect(bravoLine(goal(1), 'difficile', 'Billy')).toMatch(/difficiles comptent aussi/)
    expect(bravoLine(undefined, 'bien', 'Billy')).toBeTruthy()
  })
})

describe('sans la carte (T-136)', () => {
  it('les anciennes adresses mènent à la balade, à la sortie ou au Journal', () => {
    const to = (q: string) => withoutMap(new URLSearchParams(q))
    expect(to('balade=abc&revoir=1')).toBe('/souvenir/abc')
    expect(to('sortie=2026-12-28:matin')).toBe('/sortie/2026-12-28%3Amatin')
    expect(to('voir=balades')).toBe('/journal?voir=balades')
    expect(to('')).toBe('/journal')
  })
})
