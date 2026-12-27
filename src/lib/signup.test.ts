import { describe, expect, it } from 'vitest'
import { contactEmail, signupError, signupOpen } from './signup'

describe('la création de compte (T-126)', () => {
  it('reste fermée tant que les deux réglages ne sont pas remplis', () => {
    expect(signupOpen({})).toBe(false)
    expect(signupOpen({ VITE_SIGNUP_OPEN: 'true' })).toBe(false)
    expect(signupOpen({ VITE_SIGNUP_OPEN: 'true', VITE_CONTACT_EMAIL: 'pas une adresse' })).toBe(false)
    expect(signupOpen({ VITE_CONTACT_EMAIL: 'contact@exemple.fr' })).toBe(false)
    expect(signupOpen({ VITE_SIGNUP_OPEN: 'true', VITE_CONTACT_EMAIL: 'contact@exemple.fr' })).toBe(true)
  })

  it('l’adresse de contact est nettoyée', () => {
    expect(contactEmail({ VITE_CONTACT_EMAIL: ' contact@exemple.fr ' })).toBe('contact@exemple.fr')
    expect(contactEmail({ VITE_CONTACT_EMAIL: '' })).toBeUndefined()
  })

  it('dit ce qui manque, champ par champ', () => {
    expect(signupError('', '', 8)?.field).toBe('email')
    expect(signupError('josiane@', 'motdepasse', 8)?.text).toBe('Cette adresse e-mail n’est pas valide.')
    expect(signupError('josiane@exemple.fr', 'court', 8)).toEqual({ field: 'password', text: 'Choisissez un mot de passe de 8 caractères au moins.' })
    expect(signupError(' josiane@exemple.fr ', 'motdepasse', 8)).toBeUndefined()
  })
})
