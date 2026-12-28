import { describe, expect, it } from 'vitest'
import { hasRail, sectionOf } from './shell'

describe('le menu de gauche (iPad, ordinateur)', () => {
  it('reste sur les onglets et les écrans de détail', () => {
    for (const path of ['/', '/journal', '/competence/rappel', '/sante/poids', '/noter', '/profil/modifier']) expect(hasRail(path)).toBe(true)
  })
  it('laisse la place à la mission, au départ et à l’ouverture', () => {
    for (const path of ['/mission', '/questionnaire', '/bienvenue', '/ouverture', '/balade-en-cours', '/balade/recap/1']) expect(hasRail(path)).toBe(false)
  })
  it('allume l’onglet d’où vient un écran de détail', () => {
    expect(sectionOf('/')).toBe('aujourdhui')
    expect(sectionOf('/exercice')).toBe('apprendre')
    expect(sectionOf('/sortie/2026-12-28-matin')).toBe('journal')
    expect(sectionOf('/document/nouveau')).toBe('sante')
    expect(sectionOf('/confidentialite')).toBe('profil')
  })
})
