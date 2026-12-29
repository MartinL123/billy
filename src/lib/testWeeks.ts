import { addDays, diffDays, type ISODate } from './dates'
import type { JournalEvent } from './journal'

// T-139 : qui revient pendant le test privé (docs/setup/qui-revient.md). Pour chaque testeur qui a dit oui, on garde
// seulement les semaines où il a noté au moins une chose, comptées depuis son accord. Jamais quoi, ni quel jour.

/** Le suivi s’arrête tout seul après ces semaines ; la décision se prend sur la dernière. */
export const TEST_WEEKS = 4
/** Le signal du plan marketing : 4 testeurs encore actifs. */
export const TEST_GOAL = 4

/** La réponse du testeur, dans son profil. `startedOn` n’existe que s’il a dit oui. */
export interface TestConsent {
  answeredOn: ISODate
  startedOn?: ISODate
}

/** Ce que Martin peut lire : testWeeks/{uid}. Rien d’autre n’y est accepté (firestore.rules). */
export interface Tester {
  email: string
  startedOn: ISODate
  weeks: number[]
}

/** La semaine du test (1 à 4) où tombe ce jour ; rien avant l’accord ni après la quatrième. */
export function testWeek(startedOn: ISODate, day: ISODate): number | undefined {
  const days = diffDays(startedOn, day)
  const week = Math.floor(days / 7) + 1
  return days >= 0 && week <= TEST_WEEKS ? week : undefined
}

/** Une chose notée par la personne : ouvrir l’app, commencer une séance ou recevoir une balade de la Watch n’en est pas une. */
export function isActivity(event: Pick<JournalEvent, 'type'> & { source?: string }): boolean {
  if (event.type === 'walk_saved') return event.source !== 'watch'
  return event.type === 'care_done' || event.type === 'session_done' || event.type === 'noted'
}

export type WeekState = 'active' | 'vide' | 'en-cours' | 'a-venir'

/** L’état des 4 semaines d’un testeur. La semaine en cours n’est « vide » qu’une fois finie. */
export function weekStates(tester: Tester, today: ISODate): WeekState[] {
  return Array.from({ length: TEST_WEEKS }, (_, i) => {
    if (tester.weeks.includes(i + 1)) return 'active'
    if (today < addDays(tester.startedOn, i * 7)) return 'a-venir'
    return today < addDays(tester.startedOn, (i + 1) * 7) ? 'en-cours' : 'vide'
  })
}

/** Combien sont actifs la dernière semaine, et combien l’ont finie. */
export function lastWeek(testers: Tester[], today: ISODate) {
  const states = testers.map((t) => weekStates(t, today)[TEST_WEEKS - 1])
  return { active: states.filter((s) => s === 'active').length, pending: states.filter((s) => s === 'en-cours' || s === 'a-venir').length }
}
