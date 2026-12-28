import { describe, expect, it } from 'vitest'
import { canReloadNow, pathOfHash } from './appUpdate'

describe('nouvelle version de l’app (T-142)', () => {
  it('lit l’écran ouvert dans l’adresse', () => {
    expect(pathOfHash('')).toBe('/')
    expect(pathOfHash('#/')).toBe('/')
    expect(pathOfHash('#/noter?depuis=quete')).toBe('/noter')
  })

  it('attend la fin d’une saisie avant de recharger', () => {
    for (const path of ['/noter', '/profil/modifier', '/evenement/nouveau', '/document/nouveau', '/souvenir/abc/modifier', '/questionnaire', '/mission', '/exercice']) expect(canReloadNow(path, false), path).toBe(false)
    expect(canReloadNow('/', true)).toBe(false)
  })

  it('recharge tout de suite ailleurs', () => {
    for (const path of ['/', '/apprendre', '/journal', '/sante', '/souvenir/abc', '/profil']) expect(canReloadNow(path, false), path).toBe(true)
  })
})
