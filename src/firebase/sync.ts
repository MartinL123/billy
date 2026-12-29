import { onSnapshot, orderBy, query, where, type QuerySnapshot } from 'firebase/firestore'
import { todayISO } from '../lib/dates'
import { needsFull, parseFullSync, recentSince, type FullSync } from '../lib/fullSync'
import { uid, userCol } from './paths'
import type { WithId } from './types'

/** Les suivis datés qui ne se modifient plus une fois passés. Souvenirs, soins, poids et documents restent relus en entier. */
export type LogName = 'sessions' | 'exposures' | 'xpLog' | 'dailyQuest' | 'bones' | 'walks'

const key = (name: LogName) => `billy.relecture.${uid()}.${name}`

const lastFull = (name: LogName): FullSync | undefined => {
  try {
    return parseFullSync(localStorage.getItem(key(name)))
  } catch {
    return undefined
  }
}

const rememberFull = (name: LogName, count: number) => {
  try {
    localStorage.setItem(key(name), JSON.stringify({ on: todayISO(), count } satisfies FullSync))
  } catch {
    // Stockage refusé (navigation privée) : tout sera relu la prochaine fois.
  }
}

/** Écoute un suivi daté, le plus récent d’abord, en lisant au serveur seulement ce qu’il faut (T-135). */
export function watchLog<T>(name: LogName, onData: (items: WithId<T>[]) => void): () => void {
  const all = query(userCol(name), orderBy('date', 'desc'))
  const failed = (error: unknown) => console.error(`Lecture de ${name} impossible`, error)
  const show = (snap: QuerySnapshot) => onData(snap.docs.map((d) => ({ ...(d.data() as T), id: d.id, pending: d.metadata.hasPendingWrites })))

  let stops: (() => void)[] = []
  const stop = () => {
    stops.forEach((s) => s())
    stops = []
  }

  const full = () => {
    let noted = false
    stops = [
      onSnapshot(
        all,
        { includeMetadataChanges: true },
        (snap) => {
          if (!noted && !snap.metadata.fromCache) {
            noted = true
            rememberFull(name, snap.size)
          }
          show(snap)
        },
        failed,
      ),
    ]
  }

  const last = lastFull(name)
  if (!last || needsFull(last, todayISO())) {
    full()
    return stop
  }

  // Le serveur ne sert qu’à rafraîchir les jours récents ; l’écran lit la mémoire de l’appareil, qui en profite.
  let first = true
  let short = false
  const cached = onSnapshot(
    all,
    { includeMetadataChanges: true, source: 'cache' },
    (snap) => {
      if (short) return
      // La mémoire a été vidée (en partie) depuis : on relit tout.
      if (first && snap.size < last.count) {
        short = true
        stop()
        full()
        return
      }
      first = false
      show(snap)
    },
    failed,
  )
  const recent = onSnapshot(query(userCol(name), where('date', '>=', recentSince(todayISO())), orderBy('date', 'desc')), () => undefined, failed)
  stops = [cached, recent]
  return stop
}
