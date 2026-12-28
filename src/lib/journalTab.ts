import { stepPhraseLower } from '../content/phrases'
import { progressFeed } from './billyPage'
import type { BossProgress } from './bossProgress'
import { diffDays, formatDayHeading, parseISO, type ISODate } from './dates'
import { journalItems } from './dogJournal'
import { place } from './garden'
import type { NotedOuting } from './notedOutings'
import { formatRouteDistance, type Route } from './route'
import type { WalkItem } from './walkList'
import { formatHour, sortieName } from './walks'

// Le journal (T-136) : ses sorties, ses souvenirs, ses progrès et ce qui a été fait pour sa santé, jour après jour.
// Les balades enregistrées avec un tracé y sont des sorties comme les autres : leur durée, sans carte (leur tracé reste
// dans Firestore). La collecte est celle du journal de la carte (`journalItems`) ; ici, seulement ce qu’on montre.

export type JournalFilter = 'tout' | 'souvenirs' | 'sorties' | 'progres' | 'sante'

export const JOURNAL_FILTERS: { id: JournalFilter; label: string }[] = [
  { id: 'tout', label: 'Tout' },
  { id: 'souvenirs', label: 'Souvenirs' },
  { id: 'sorties', label: 'Sorties' },
  { id: 'progres', label: 'Progrès' },
  { id: 'sante', label: 'Santé' },
]

/** Le filtre lu dans l’adresse ; les anciens noms (« balades », « seances ») restent compris. */
export function journalFilter(value: string | null): JournalFilter {
  if (value === 'balades') return 'sorties'
  if (value === 'seances') return 'progres'
  return JOURNAL_FILTERS.find((f) => f.id === value)?.id ?? 'tout'
}

export interface JournalRow {
  key: string
  date: ISODate
  at: number
  filter: Exclude<JournalFilter, 'tout'>
  icon: 'sortie' | 'souvenir' | 'seance' | 'etape' | 'sante'
  title: string
  line: string
  to: string
  /** La première photo : la ligne devient une carte avec son image. */
  thumb?: string
  feeling?: string
}

export interface JournalDay {
  date: ISODate
  label: string
  rows: JournalRow[]
}

type EntryInput = Parameters<typeof journalItems>[0]['entries'][number] & { route?: { points?: unknown[]; moments?: { type: string; street?: string }[] } }

interface Input {
  walks: WalkItem[]
  outings: NotedOuting[]
  entries: EntryInput[]
  events: Parameters<typeof journalItems>[0]['events']
  weights: Parameters<typeof journalItems>[0]['weights']
  xpLog: Parameters<typeof progressFeed>[1]
  progress: Record<string, Pick<BossProgress, 'level'> | undefined>
}

const hhmm = (iso: string) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Paris' }).format(new Date(iso))
export const minutesLabel = (min: number) => (min >= 60 ? `${Math.floor(min / 60)}\u00a0h${min % 60 ? `\u00a0${String(min % 60).padStart(2, '0')}` : ''}` : `${min}\u00a0min`)

/** Le nom d’une balade : le sien, sinon « Sortie du matin » d’après son départ. */
export function walkTitle(walk: Pick<WalkItem, 'name' | 'route'>): string {
  if (walk.name !== 'Balade') return walk.name
  return walk.route.startTime && !Number.isNaN(Date.parse(walk.route.startTime)) ? sortieName(hhmm(walk.route.startTime)) : 'Une sortie'
}

/** Tout ce que montre le journal, du plus récent au plus ancien. */
export function journalRows(input: Input): JournalRow[] {
  const byId = new Map(input.entries.map((e) => [e.id, e]))
  const rows: JournalRow[] = journalItems(input).map((item): JournalRow => {
    const base = { key: `${item.kind}:${item.id}`, date: item.date, at: item.at }
    const entry = byId.get(item.id)
    const thumb = entry?.photos[0]?.thumbFileId
    const more = { ...(thumb ? { thumb } : {}), ...(entry?.feeling ? { feeling: entry.feeling } : {}) }
    const memory = `/souvenir/${encodeURIComponent(item.id)}`
    switch (item.kind) {
      case 'walk':
        return { ...base, ...more, filter: 'sorties', icon: 'sortie', title: walkTitle(item.walk), line: item.walk.route.durationMin ? minutesLabel(item.walk.route.durationMin) : '', to: memory }
      case 'outing':
        return { ...base, filter: 'sorties', icon: 'sortie', title: item.outing.name, line: minutesLabel(item.outing.minutes), to: `/sortie/${encodeURIComponent(item.id)}` }
      case 'memo':
        return { ...base, ...more, filter: 'souvenirs', icon: 'souvenir', title: item.title, line: '', to: memory }
      case 'session':
        return { ...base, ...more, filter: 'progres', icon: 'seance', title: item.title, line: item.line, to: memory }
      case 'care':
        return { ...base, filter: 'sante', icon: 'sante', title: item.title, line: item.line, to: `/evenement/${encodeURIComponent(item.id)}` }
      case 'weight': {
        const [title = '', kg = ''] = item.title.split(' · ')
        return { ...base, filter: 'sante', icon: 'sante', title, line: kg, to: '/sante/poids' }
      }
    }
  })
  for (const step of progressFeed([], input.xpLog, input.progress)) {
    const [, bossId = '', n = ''] = /^palier-(.+)-(\d)$/.exec(step.id) ?? []
    const at = Date.parse(step.createdAt ?? '')
    rows.push({ key: `etape:${step.id}`, date: step.date, at: Number.isFinite(at) ? at : new Date(`${step.date}T12:00:00`).getTime(), filter: 'progres', icon: 'etape', title: place(`Il ${stepPhraseLower(bossId, Number(n))}`), line: 'Étape acquise', to: step.to })
  }
  return rows.sort((a, b) => b.date.localeCompare(a.date) || b.at - a.at)
}

/** Les chiffres d’une balade dans son détail (T-136) : durée, départ, distance ; ceux qu’on n’a pas ne s’affichent pas. */
export function walkStats(route: Route): { value: string; label: string }[] {
  const start = route.startTime && !Number.isNaN(Date.parse(route.startTime)) ? formatHour(hhmm(route.startTime)) : ''
  return [
    { value: route.durationMin ? minutesLabel(route.durationMin) : '', label: 'Durée' },
    { value: start, label: 'Départ' },
    { value: route.distanceM ? formatRouteDistance(route.distanceM) : '', label: 'Distance' },
  ]
}

/** « Aujourd’hui », « Hier », « Vendredi 25 décembre » (l’année si elle diffère). */
export function dayHeading(date: ISODate, today: ISODate): string {
  const diff = diffDays(date, today)
  if (diff === 0) return 'Aujourd’hui'
  if (diff === 1) return 'Hier'
  const heading = formatDayHeading(date)
  return parseISO(date).y === parseISO(today).y ? heading : `${heading} ${parseISO(date).y}`
}

/** Les `limit` premières lignes d’un filtre, groupées par jour, et leur nombre total. */
export function journalDays(rows: JournalRow[], filter: JournalFilter, today: ISODate, limit = Infinity): { days: JournalDay[]; total: number } {
  const kept = filter === 'tout' ? rows : rows.filter((r) => r.filter === filter)
  const days: JournalDay[] = []
  for (const row of kept.slice(0, limit)) {
    const last = days[days.length - 1]
    if (last?.date === row.date) last.rows.push(row)
    else days.push({ date: row.date, label: dayHeading(row.date, today), rows: [row] })
  }
  return { days, total: kept.length }
}

/** L’état vide d’un filtre (le journal, lui, a déjà quelque chose). */
export const EMPTY_FILTER: Record<JournalFilter, string> = {
  tout: 'Rien pour l’instant.',
  souvenirs: 'Pas encore de souvenir. Une photo ou quelques mots suffisent.',
  sorties: 'Pas encore de sortie notée.',
  progres: 'Ses missions et ses étapes acquises se rangeront ici.',
  sante: 'Ses soins faits et ses pesées se rangeront ici.',
}
