// La création de compte par soi-même (T-126). Fermée par défaut : elle ne s’ouvre que si les deux variables de build
// sont remplies, dont une adresse de contact (un inconnu doit pouvoir écrire à qui garde ses données).

const looksLikeEmail = (text: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)

/** L’adresse de contact affichée dans « Vos données et vous », ou rien. */
export function contactEmail(env: Record<string, unknown>): string | undefined {
  const value = typeof env.VITE_CONTACT_EMAIL === 'string' ? env.VITE_CONTACT_EMAIL.trim() : ''
  return looksLikeEmail(value) ? value : undefined
}

export const signupOpen = (env: Record<string, unknown>): boolean => env.VITE_SIGNUP_OPEN === 'true' && contactEmail(env) !== undefined

export interface SignupError {
  field: 'email' | 'password'
  text: string
}

/** Ce qui se vérifie avant d’appeler Firebase ; rien si tout va bien. */
export function signupError(email: string, password: string, minPassword: number): SignupError | undefined {
  if (!email.trim()) return { field: 'email', text: 'Entrez votre adresse e-mail.' }
  if (!looksLikeEmail(email.trim())) return { field: 'email', text: 'Cette adresse e-mail n’est pas valide.' }
  if (password.length < minPassword) return { field: 'password', text: `Choisissez un mot de passe de ${minPassword} caractères au moins.` }
  return undefined
}

export const MANAGER_NOTE = 'Vos données restent privées. Martin, qui gère l’app, peut techniquement y accéder.'

/** « Comment avez-vous connu l’app ? » (T-148), facultatif : gardé dans le compte (`users/{uid}.source`), jamais ailleurs. */
export const SOURCES = [
  { value: 'ami', label: 'Par un ami ou la famille' },
  { value: 'reseaux', label: 'Sur les réseaux sociaux' },
  { value: 'recherche', label: 'En cherchant sur Internet' },
  { value: 'pro', label: 'Par un vétérinaire ou un éducateur' },
  { value: 'autre', label: 'Autrement' },
] as const
export type Source = (typeof SOURCES)[number]['value']
