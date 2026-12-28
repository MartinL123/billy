import { addDays, diffDays, formatLong, parseISO, weekdayName, type ISODate } from './dates'
import { isLifeStep, lateCare, nextThing } from './healthScreen'
import { formatHour, WALK_SLOTS, type WalkSlot } from './walks'

// L’écran Aujourd’hui (T-136) : la mission d’abord, toujours ; puis un seul soin, ses sorties, un souvenir.
// Fonctions pures, testées.

interface CareLike {
  date: ISODate | ''
  done: boolean
  time?: string
  type?: string
}

/** Un soin à venir s’affiche sur Aujourd’hui dans les 7 jours qui précèdent. */
const CARE_SOON_DAYS = 7

/** Le soin montré sous la mission : le plus ancien à faire, sinon le prochain de la semaine. Jamais une étape de vie. */
export function careOfDay<T extends CareLike>(events: T[], today: ISODate): T | undefined {
  const late = lateCare(events, today)[0]
  if (late) return late
  const next = nextThing(
    events.filter((e) => !isLifeStep(e)),
    today,
  )
  return next?.date && diffDays(today, next.date) <= CARE_SOON_DAYS ? next : undefined
}

/** Au-delà de six mois, « 3 janvier » ne dit plus de quelle année on parle. */
const CLEAR_YEAR_DAYS = 180

/** « 26 décembre », avec l’année seulement si elle est utile. */
export const dayText = (date: ISODate, today: ISODate): string => {
  const { y } = parseISO(date)
  return y === parseISO(today).y || Math.abs(diffDays(today, date)) < CLEAR_YEAR_DAYS ? formatLong(date).replace(` ${y}`, '') : formatLong(date)
}

/** « Prévu samedi », « Prévu aujourd’hui », « Prévu le 3 décembre » : jamais « en retard ». */
export function plannedShort(date: ISODate, today: ISODate): string {
  const diff = diffDays(today, date)
  if (diff === 0) return 'Prévu aujourd’hui'
  if (diff === 1) return 'Prévu demain'
  if (diff === -1) return 'Prévu hier'
  if (Math.abs(diff) < 7) return `Prévu ${weekdayName(date)}`
  return `Prévu le ${dayText(date, today)}`
}

/** « Prévu samedi 26 décembre » (Santé). */
export function plannedLong(date: ISODate, today: ISODate): string {
  return date === today ? 'Prévu aujourd’hui' : `Prévu ${weekdayName(date)} ${dayText(date, today)}`
}

/** « 3 janvier, dans 6 jours », « 17 janvier à 10 h 30 » (une heure compte plus que le nombre de jours). */
export function comingLine(event: { date: ISODate; time?: string }, today: ISODate): string {
  const day = dayText(event.date, today)
  if (event.time) return `${day} à ${formatHour(event.time)}`
  const days = diffDays(today, event.date)
  if (days === 0) return 'Aujourd’hui'
  if (days === 1) return `${day}, demain`
  return days <= 31 ? `${day}, dans ${days}\u00a0jours` : day
}

/** À côté de la date d’un soin à venir : « À 11 h », « Dans 6 jours ». */
export function comingShort(event: { date: ISODate; time?: string }, today: ISODate): string {
  const days = diffDays(today, event.date)
  const day = days === 0 ? 'Aujourd’hui' : days === 1 ? 'Demain' : ''
  if (event.time) return day ? `${day} à ${formatHour(event.time)}` : `À ${formatHour(event.time)}`
  return day || (days <= 31 ? `Dans ${days}\u00a0jours` : dayText(event.date, today))
}

/** Sous la prochaine sortie : la durée conseillée pour la prochaine, ou « Toutes notées ». */
export function outingsNote(allDone: boolean, advised: number | undefined): string {
  if (allDone) return 'Toutes notées'
  if (advised === undefined) return ''
  return advised ? `${advised}\u00a0min conseillées` : 'Juste ses besoins'
}

/**
 * Un compte tout neuf : rien n’a encore été noté ni fait. Aujourd’hui montre alors sa première mission et trois idées
 * pour la suite, à la place du soin et des sorties.
 */
export const isFresh = ({ walks, entries, quests }: { walks: { done?: object }[]; entries: unknown[]; quests: { done?: boolean }[] }): boolean => entries.length === 0 && !quests.some((q) => q.done) && !walks.some((w) => Object.keys(w.done ?? {}).length > 0)

export interface OpenSlot {
  date: ISODate
  slot: WalkSlot
  /** « Matin », « Hier soir ». */
  label: string
}

/** Les sorties qu’on peut encore noter depuis le Journal : celles d’aujourd’hui, puis celles d’hier. */
export function openSlots(days: { date: ISODate; done?: Partial<Record<WalkSlot, string>> }[], today: ISODate): OpenSlot[] {
  return [today, addDays(today, -1)].flatMap((date) => {
    const done = days.find((d) => d.date === date)?.done ?? {}
    return WALK_SLOTS.filter((s) => !done[s.id]).map((s) => ({ date, slot: s.id, label: date === today ? s.label : `Hier ${s.label.toLowerCase()}` }))
  })
}

/** Celle qu’on vient sans doute de faire : la dernière sortie d’aujourd’hui dont l’heure est passée, sinon la première. */
export function likelySlot(open: OpenSlot[], today: ISODate, times: Record<WalkSlot, string>, now: string): number {
  let best = 0
  open.forEach((o, i) => {
    if (o.date === today && times[o.slot] <= now) best = i
  })
  return best
}
