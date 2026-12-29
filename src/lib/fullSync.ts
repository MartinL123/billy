import { addDays, diffDays, type ISODate } from './dates'

// T-135 : à chaque ouverture, Firebase compte une lecture par document relu. Les suivis datés (séances, sorties, points…)
// ne changent plus une fois passés : on n’écoute que les jours récents, le reste vient de la mémoire de l’appareil, et
// tout est relu une fois par semaine.

/** Les jours écoutés au serveur. Toujours plus que FULL_EVERY : rien ne tombe entre deux relectures complètes. */
export const RECENT_DAYS = 14
export const FULL_EVERY = 7

/** La dernière relecture complète d’une collection sur cet appareil : son jour, et le nombre de documents reçus. */
export interface FullSync {
  on: ISODate
  count: number
}

export function parseFullSync(raw: string | null): FullSync | undefined {
  try {
    const value = JSON.parse(raw ?? 'null') as Partial<FullSync> | null
    return typeof value?.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.on) && typeof value.count === 'number' ? { on: value.on, count: value.count } : undefined
  } catch {
    return undefined
  }
}

/** Faut-il tout relire ? Première fois, une semaine passée, ou horloge revenue en arrière. */
export function needsFull(last: FullSync | undefined, today: ISODate): boolean {
  if (!last) return true
  const age = diffDays(last.on, today)
  return age < 0 || age >= FULL_EVERY
}

export const recentSince = (today: ISODate): ISODate => addDays(today, -RECENT_DAYS)
