import { describe, expect, it } from 'vitest'
import { isDue, localParts, minutesToWait, reminderText, vapidKeyBytes } from './reminder'

const on = { daily: true, timeZone: 'Europe/Paris' }

describe('rappel du soir', () => {
  it('lit l’heure de Paris, été comme hiver', () => {
    // 13 octobre : heure d'été (UTC+2). 1er décembre : heure d'hiver (UTC+1).
    expect(localParts(new Date('2026-10-13T19:05:00Z'), 'Europe/Paris')).toEqual({ date: '2026-10-13', minutes: 21 * 60 + 5 })
    expect(localParts(new Date('2026-12-01T20:05:00Z'), 'Europe/Paris')).toEqual({ date: '2026-12-01', minutes: 21 * 60 + 5 })
    expect(localParts(new Date('2026-10-13T22:30:00Z'), 'Europe/Paris').date).toBe('2026-10-14')
  })

  it('part seulement entre 18 h et 22 h', () => {
    expect(isDue(on, new Date('2026-12-28T16:59:00Z'))).toBe(false)
    expect(isDue(on, new Date('2026-12-28T17:00:00Z'))).toBe(true)
    expect(isDue(on, new Date('2026-12-28T20:59:00Z'))).toBe(true)
    expect(isDue(on, new Date('2026-12-28T21:00:00Z'))).toBe(false)
  })

  it('un passage arrivé entre 15 h et 18 h attend 18 h ; plus tôt ou plus tard, il n’attend pas', () => {
    expect(minutesToWait(new Date('2026-12-28T13:59:00Z'))).toBe(0)
    expect(minutesToWait(new Date('2026-12-28T14:00:00Z'))).toBe(180)
    expect(minutesToWait(new Date('2026-12-28T16:50:00Z'))).toBe(10)
    expect(minutesToWait(new Date('2026-12-28T17:00:00Z'))).toBe(0)
    expect(minutesToWait(new Date('2026-07-14T15:50:00Z'))).toBe(10)
  })

  it('une seule notification par jour et par appareil', () => {
    expect(isDue({ ...on, lastSent: '2026-12-28' }, new Date('2026-12-28T19:15:00Z'))).toBe(false)
    expect(isDue({ ...on, lastSent: '2026-12-27' }, new Date('2026-12-28T19:15:00Z'))).toBe(true)
  })

  it('rien sans accord : un ancien abonnement (soir ou sorties) ne reçoit rien', () => {
    expect(isDue({ timeZone: 'Europe/Paris' }, new Date('2026-12-28T19:15:00Z'))).toBe(false)
  })

  it('écrit le texte au nom du chien, sans reproche', () => {
    expect(reminderText('Billy').title).toBe('Un moment avec Billy\u00a0?')
    expect(reminderText('').title).toContain('votre chien')
    expect(Object.values(reminderText('Rex')).join(' ')).not.toMatch(/oubli|pas encore|toujours pas|n’avez pas/i)
  })

  it('convertit la clé publique en octets', () => {
    expect([...vapidKeyBytes('AQID')]).toEqual([1, 2, 3])
    expect([...vapidKeyBytes('_-8')]).toEqual([255, 239])
  })
})
