import { describe, expect, it } from 'vitest'
import { MAX_PDF_SIZE } from './chunks'
import { PHOTO } from './image'
import { FIRST_QUOTA, fits, NEW_QUOTA, quotaFor, usageLabel, usageLevel } from './usage'

const MB = 1024 * 1024

describe('espace par compte', () => {
  it('T-130 : 80 Mo pour les premiers comptes, 20 Mo pour ceux du test privé', () => {
    expect(quotaFor('Wed, 14 Oct 2026 08:00:00 GMT')).toBe(80 * MB)
    expect(quotaFor('Sat, 02 Jan 2027 08:00:00 GMT')).toBe(20 * MB)
    expect(quotaFor(undefined)).toBe(80 * MB)
  })

  it('message doux à 90 %, plein à 100 %', () => {
    expect(usageLevel(34 * MB, FIRST_QUOTA)).toBe('ok')
    expect(usageLevel(72 * MB, FIRST_QUOTA)).toBe('presque')
    expect(usageLevel(80 * MB, FIRST_QUOTA)).toBe('plein')
    expect(usageLevel(18 * MB, NEW_QUOTA)).toBe('presque')
    expect(usageLevel(20 * MB, NEW_QUOTA)).toBe('plein')
  })

  it('refuse un ajout qui dépasserait l’espace', () => {
    expect(fits(79 * MB, 500 * 1024, FIRST_QUOTA)).toBe(true)
    expect(fits(79.8 * MB, 500 * 1024, FIRST_QUOTA)).toBe(false)
    expect(fits(19.8 * MB, 500 * 1024, NEW_QUOTA)).toBe(false)
  })

  it('affiche l’espace en Mo', () => {
    expect(usageLabel(34 * MB, FIRST_QUOTA)).toBe('Espace utilisé : 34 Mo sur 80 Mo')
    expect(usageLabel(0, NEW_QUOTA)).toBe('Espace utilisé : 0 Mo sur 20 Mo')
  })

  it('PDF limités à 5 Mo, photos à 1280 px', () => {
    expect(MAX_PDF_SIZE).toBe(5 * MB)
    expect(PHOTO).toEqual({ maxSide: 1280, quality: 0.75 })
  })
})

import { showInstallBanner } from './install'

describe('bandeau d’installation', () => {
  const day = 24 * 60 * 60 * 1000
  it('jamais depuis l’icône ; dans le navigateur, revient au plus tous les 7 jours', () => {
    expect(showInstallBanner(true, null, 0)).toBe(false)
    expect(showInstallBanner(false, null, 0)).toBe(true)
    expect(showInstallBanner(false, 0, 6 * day)).toBe(false)
    expect(showInstallBanner(false, 0, 7 * day)).toBe(true)
  })
})
