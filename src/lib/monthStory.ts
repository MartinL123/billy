import { addDays, addMonths, daysInMonth, formatMonthYear, isValidISO, monthKey, parseISO, type ISODate } from './dates'
import { minutesLabel, type JournalRow } from './journalTab'
import { outingTotals, type NotedOuting } from './notedOutings'
import { weekStart, type WalkItem } from './walkList'

// Le temps dehors de la semaine et « Le mois de Billy » (T-143) : ce que le journal sait déjà, résumé. Des faits, jamais
// un objectif ni une comparaison : un chiot n’a pas à sortir plus que la semaine d’avant.

type Walks = Pick<WalkItem, 'date' | 'route'>[]
type Outings = Pick<NotedOuting, 'date' | 'minutes'>[]
const between = <T extends { date: ISODate }>(items: T[], from: ISODate, to: ISODate) => items.filter((i) => i.date >= from && i.date <= to)

export interface WeekOutside {
  time: string
  /** « dehors cette semaine », ou la semaine dernière tant que celle-ci n’a rien. */
  label: string
  detail: string
}

/** Le temps dehors depuis lundi ; rien cette semaine : celui de la semaine dernière ; rien non plus : rien à montrer. */
export function weekOutside(walks: Walks, outings: Outings, today: ISODate): WeekOutside | undefined {
  const monday = weekStart(today)
  for (const [from, to, label] of [[monday, today, 'dehors cette semaine'], [addDays(monday, -7), addDays(monday, -1), 'dehors la semaine dernière']] as const) {
    const { minutes, count } = outingTotals(between(walks, from, to), between(outings, from, to))
    if (minutes > 0) return { time: minutesLabel(Math.round(minutes)), label, detail: count > 1 ? `En ${count} sorties` : 'En une sortie' }
  }
  return undefined
}

export interface MonthPhoto {
  entryId: string
  fileId: string
  thumbFileId: string
}

export interface MonthStory {
  /** « 2026-12 ». */
  month: string
  /** Minutes dehors. */
  minutes: number
  outings: number
  souvenirs: number
  sessions: number
  /** Les étapes acquises : « Il revient quand on l’appelle ». */
  steps: string[]
  /** La première et la dernière pesée du mois. */
  weight?: { from: number; to: number }
  /** Une photo par moment, de la plus ancienne à la plus récente. */
  photos: MonthPhoto[]
}

export interface MonthInput {
  rows: Pick<JournalRow, 'date' | 'icon' | 'title'>[]
  walks: Walks
  outings: Outings
  weights: { date: ISODate; kg: number }[]
  entries: { id: string; date: ISODate; photos: { fileId: string; thumbFileId: string }[] }[]
}

/** Les mois qui ont quelque chose à raconter, du plus récent au plus ancien. */
export const storyMonths = (rows: { date: ISODate }[], today: ISODate): string[] => [...new Set(rows.filter((r) => r.date <= today).map((r) => monthKey(r.date)))].sort().reverse()

/** Le mois proposé dans le Journal : celui qui vient de finir pendant la première semaine, sinon le plus récent. */
export function monthToOffer(months: string[], today: ISODate): string | undefined {
  const before = monthKey(addMonths(`${monthKey(today)}-01`, -1))
  return parseISO(today).d <= 7 && months.includes(before) ? before : months[0]
}

export const isMonth = (value: string | undefined): value is string => Boolean(value && /^\d{4}-\d{2}$/.test(value) && isValidISO(`${value}-01`))

/** Le dernier jour du mois, ou aujourd’hui pour le mois en cours : pour l’âge du chien. */
export function monthEnd(month: string, today: ISODate): ISODate {
  const { y, m } = parseISO(`${month}-01`)
  const last = `${month}-${daysInMonth(y, m)}`
  return last < today ? last : today
}

/** « Décembre », ou « Décembre 2025 » une autre année. */
export const monthName = (month: string, today: ISODate): string => {
  const full = formatMonthYear(`${month}-01`)
  return month.slice(0, 4) === today.slice(0, 4) ? full.slice(0, -5) : full
}

export function monthStory(input: MonthInput, month: string): MonthStory {
  const here = <T extends { date: ISODate }>(items: T[]) => items.filter((i) => monthKey(i.date) === month)
  const rows = here(input.rows)
  const totals = outingTotals(here(input.walks), here(input.outings))
  const weights = here(input.weights).sort((a, b) => a.date.localeCompare(b.date))
  const [first, last] = [weights[0], weights.at(-1)]
  return {
    month,
    minutes: Math.round(totals.minutes),
    outings: totals.count,
    souvenirs: rows.filter((r) => r.icon === 'souvenir').length,
    sessions: rows.filter((r) => r.icon === 'seance').length,
    steps: rows.filter((r) => r.icon === 'etape').map((r) => r.title),
    ...(first && last ? { weight: { from: first.kg, to: last.kg } } : {}),
    photos: here(input.entries)
      .sort((a, b) => a.date.localeCompare(b.date))
      .flatMap((e) => (e.photos[0] ? [{ entryId: e.id, fileId: e.photos[0].fileId, thumbFileId: e.photos[0].thumbFileId }] : [])),
  }
}

/** `max` photos réparties sur tout le mois, la première et la dernière comprises. */
export const spread = <T>(items: T[], max: number): T[] => (items.length <= max ? items : Array.from({ length: max }, (_, i) => items[Math.round((i * (items.length - 1)) / (max - 1))]!))

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`

/** Les chiffres écrits sur l’image, trois au plus ; un zéro ne s’écrit pas. */
export function monthFacts(s: MonthStory): string[] {
  return [s.minutes ? `${minutesLabel(s.minutes)} dehors` : '', s.souvenirs ? plural(s.souvenirs, 'souvenir') : '', s.steps.length ? plural(s.steps.length, 'étape') : s.sessions ? plural(s.sessions, 'séance') : ''].filter(Boolean)
}

/** Le détail de la ligne du Journal : « 12 photos », sinon ses chiffres. */
export const monthTeaser = (s: MonthStory): string => (s.photos.length ? plural(s.photos.length, 'photo') : (monthFacts(s)[0] ?? 'Son mois en un coup d’œil'))

const kg = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',')
/** « De 12,4 à 14,1 kg », ou « 14,1 kg ». */
export const weightLine = ({ from, to }: { from: number; to: number }): string => (kg(from) === kg(to) ? `${kg(to)}\u00a0kg` : `De ${kg(from)} à ${kg(to)}\u00a0kg`)
