import { describe, expect, it } from 'vitest'
import { SKILLS } from '../content/phrases'
import { bravoLine } from './bravo'
import { activeSkills } from './active'
import { START_CHOICES, startReason, startSkills } from './depart'
import { withoutMap } from './mapPanel'
import { dailyQuest } from './quest'
import { isSenior, withAgeTraits } from './questionnaire'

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

describe('la première mission selon l’âge (T-162)', () => {
  const today = '2026-12-31'
  const firstFor = (choice: 'rappel' | 'conseil', birthDate: string) =>
    dailyQuest({ today, active: activeSkills(startSkills(choice, isSenior(birthDate, today)), withAgeTraits([], birthDate, today), {}), progress: {}, moments: [], rests: [], first: true })

  it('un chiot commence par son prénom, un chien de dix ans non', () => {
    for (const choice of ['rappel', 'conseil'] as const) expect(firstFor(choice, '2026-09-01').planned?.exercise.id).toBe('prenom')
    expect(firstFor('rappel', '2016-09-01').bossId).toBe('rappel')
    expect(firstFor('conseil', '2016-09-01').bossId).toBe('soins')
  })
  it('sans date de naissance, rien ne change', () => {
    expect(withAgeTraits(['craintif'], '', today)).toEqual(['craintif'])
    expect(startSkills('rappel', isSenior('', today))![0]).toBe('lien')
  })
  it('la raison affichée correspond à la mission', () => {
    expect(startReason('rappel', 'lien')).toMatch(/base du rappel/)
    expect(startReason('rappel', 'rappel')).toBeUndefined()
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
