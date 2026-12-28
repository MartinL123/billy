// Espace par compte : Firestore gratuit = 1 Go en tout. Les comptes d’avant le test privé gardent 80 Mo ; ceux créés
// ensuite en ont 20 (T-130, docs/specs/capacite.md). Le texte reste toujours possible ; seules les photos et documents
// s’arrêtent.

const MB = 1024 * 1024
export const FIRST_QUOTA = 80 * MB
export const NEW_QUOTA = 20 * MB
/** Les comptes créés à partir de ce jour ont le nouvel espace. */
export const NEW_QUOTA_SINCE = '2026-12-29'

/** L’espace d’un compte selon sa date de création (Firebase Auth) ; date inconnue : jamais moins qu’avant. */
export function quotaFor(createdAt: string | undefined): number {
  const created = createdAt ? Date.parse(createdAt) : NaN
  return created >= Date.parse(NEW_QUOTA_SINCE) ? NEW_QUOTA : FIRST_QUOTA
}

/** À partir de 90 %, un message doux. */
export const ALMOST_FULL = 0.9

export type UsageLevel = 'ok' | 'presque' | 'plein'

export function usageLevel(bytes: number, quota: number): UsageLevel {
  if (bytes >= quota) return 'plein'
  if (bytes >= quota * ALMOST_FULL) return 'presque'
  return 'ok'
}

/** Peut-on encore ajouter ce fichier ? */
export const fits = (used: number, size: number, quota: number) => used + size <= quota

const mo = (bytes: number) => Math.max(0, Math.round(bytes / MB))

/** « Espace utilisé : 34 Mo sur 80 Mo » */
export const usageLabel = (bytes: number, quota: number) => `Espace utilisé : ${mo(bytes)} Mo sur ${mo(quota)} Mo`

export const FULL_MESSAGE = 'Votre espace est plein : supprimez d’anciennes photos ou documents pour en ajouter. Vous pouvez toujours écrire.'
export const ALMOST_FULL_MESSAGE = 'Votre espace est presque plein. Pensez à supprimer d’anciennes photos.'
