import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { onSnapshot } from 'firebase/firestore'
import { ensureProfile, watchAll, watchCollection, watchDog } from './db'
import { setKnownUsage } from './files'
import { accountDoc, viewedOwnerUid } from './paths'
import { isClosingAccount } from './erase'
import { watchLog } from './sync'
import type { Bone } from '../lib/bones'
import type { WalkDay } from '../lib/walks'
import { isExposure, isTrainingSession, type BillyDocument, type BillyEvent, type BossProgress, type DailyQuestDoc, type Dog, type FogZone, type InventoryItem, type Entry, type Exposure, type TrainingSession, type Weight, type WithId, type XpEntry } from './types'
import { setFemale, setNoGarden } from '../lib/garden'
import { todayISO } from '../lib/dates'
import { withAgeTraits } from '../lib/questionnaire'
import { isFemale } from '../lib/gender'
import type { Commune } from '../lib/commune'
import { removeOversizedCommunes } from './communes'

interface Data {
  dog: WithId<Dog>
  events: WithId<BillyEvent>[]
  weights: WithId<Weight>[]
  /** Les plus récentes d’abord. */
  entries: WithId<Entry>[]
  documents: WithId<BillyDocument>[]
  /** Séances de dressage, les plus récentes d’abord. */
  sessions: WithId<TrainingSession>[]
  exposures: WithId<Exposure>[]
  bossProgress: Record<string, WithId<BossProgress> | undefined>
  /** Journal d’XP, en ajout seul. */
  xpLog: WithId<XpEntry>[]
  /** Missions du jour, les plus récentes d’abord. */
  dailyQuests: WithId<DailyQuestDoc>[]
  /** Espace utilisé par les photos et documents (octets), connu même hors ligne. */
  usage: number
  /** R-104 : la dernière lecture des marches de la Watch (app iOS), ISO ; absente si le compte ne lit pas la Watch. */
  watchSyncedAt?: string
  /** Trajets habituels (20 au plus). */
  /** Brouillard : les cases de 25 m découvertes, par zone (users/{uid}/fog25/{zone}). */
  fog: WithId<FogZone>[]
  /** Communes déjà connues (contour gardé une fois), pour le pourcentage découvert. */
  communes: WithId<Commune>[]
  /** Os gagnés et dépensés. */
  bones: WithId<Bone>[]
  /** Objets achetés dans la boutique. */
  inventory: WithId<InventoryItem>[]
  /** Sorties du jour cochées, un document par jour, les plus récents d’abord. */
  walks: WithId<WalkDay>[]
  /** Nombre d’éléments écrits localement et pas encore envoyés. */
  pendingCount: number
  online: boolean
}

const DataContext = createContext<Data | null>(null)

export function useData(): Data {
  const data = useContext(DataContext)
  if (!data) throw new Error('useData hors de DataProvider')
  return data
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return online
}

const byCreation = <T extends { date: string; createdAt?: string }>(a: T, b: T) =>
  b.date.localeCompare(a.date) || (b.createdAt ?? '').localeCompare(a.createdAt ?? '')

/** Écoute en direct toutes les données de l’utilisateur (peu nombreuses) et les partage aux écrans. */
export function DataProvider({ children, fallback }: { children: ReactNode; fallback: (offline: boolean) => ReactNode }) {
  const online = useOnline()
  const [dog, setDog] = useState<WithId<Dog> | null>()
  // T-074 : le dernier profil vu. Après une coupure au premier lancement, l’écouteur peut dire le profil absent alors
  // qu’il existe : l’écran garde alors ce profil (sinon il bascule sans fin entre le squelette et l’app, et chaque
  // bascule la remonte en entier), pendant qu’ensureProfile relit le serveur. Pas pendant la suppression du compte.
  const [lastDog, setLastDog] = useState<WithId<Dog>>()
  const [events, setEvents] = useState<WithId<BillyEvent>[]>()
  const [weights, setWeights] = useState<WithId<Weight>[]>()
  const [entries, setEntries] = useState<WithId<Entry>[]>()
  const [documents, setDocuments] = useState<WithId<BillyDocument>[]>()
  const [sessions, setSessions] = useState<WithId<TrainingSession>[]>()
  const [exposures, setExposures] = useState<WithId<Exposure>[]>()
  const [bossProgress, setBossProgress] = useState<WithId<BossProgress>[]>()
  const [xpLog, setXpLog] = useState<WithId<XpEntry>[]>()
  const [dailyQuests, setDailyQuests] = useState<WithId<DailyQuestDoc>[]>()
  const [bones, setBones] = useState<WithId<Bone>[]>()
  const [usage, setUsageState] = useState(0)
  const [watchSyncedAt, setWatchSyncedAt] = useState<string | undefined>(undefined)
  const [inventory, setInventory] = useState<WithId<InventoryItem>[]>()
  const [fog, setFog] = useState<WithId<FogZone>[]>()
  const [communes, setCommunes] = useState<WithId<Commune>[]>()
  const [walks, setWalks] = useState<WithId<WalkDay>[]>()

  useEffect(() => {
    const stops = [
      watchDog((next) => {
        setDog(next)
        if (next) setLastDog(next)
      }),
      watchCollection<BillyEvent>('events', 'asc', setEvents),
      watchCollection<Weight>('weights', 'desc', setWeights),
      watchCollection<Entry>('entries', 'desc', (items) => setEntries([...items].sort(byCreation))),
      // Visiteur (T-048) : les documents (papiers, ordonnances) restent privés.
      viewedOwnerUid() ? (setDocuments([]), () => undefined) : watchCollection<BillyDocument>('documents', 'desc', (items) => setDocuments([...items].sort(byCreation))),
      // Les documents d’avant la spec V2 du dressage n’ont pas la bonne forme : ils sont ignorés, pas supprimés.
      watchLog<TrainingSession>('sessions', (items) => setSessions(items.filter(isTrainingSession).sort(byCreation))),
      watchLog<Exposure>('exposures', (items) => setExposures(items.filter(isExposure).sort(byCreation))),
      watchAll<BossProgress>('bossProgress', setBossProgress),
      watchLog<XpEntry>('xpLog', setXpLog),
      watchLog<DailyQuestDoc>('dailyQuest', setDailyQuests),
      watchLog<Bone>('bones', setBones),
      watchLog<WalkDay>('walks', setWalks),
      onSnapshot(accountDoc(), (snap) => {
        const account = snap.data() as { usage?: { bytes?: number }; watchSyncedAt?: unknown } | undefined
        setWatchSyncedAt(typeof account?.watchSyncedAt === 'string' ? account.watchSyncedAt : undefined)
        const bytes = Math.max(0, Number(account?.usage?.bytes ?? 0))
        setUsageState(bytes)
        setKnownUsage(bytes)
      }, () => undefined),
      watchAll<InventoryItem>('inventory', setInventory),
      watchAll<FogZone>('fog25', setFog),
      watchAll<Commune>('communes', setCommunes),
    ]
    return () => stops.forEach((stop) => stop())
  }, [])

  // Premier lancement : un espace vide, dès que le serveur est joignable. Le nom, les dates et la santé
  // viennent du questionnaire de départ. Aucune donnée de départ n’est plus jamais appliquée d’office.
  useEffect(() => {
    if (dog !== null || !online || isClosingAccount() || viewedOwnerUid()) return
    let alive = true
    let timer: ReturnType<typeof setTimeout> | undefined
    // T-142 : un échec se rattrape (3 s, 6 s, 12 s… 1 min au plus), et le profil trouvé ou créé s’affiche tout de suite :
    // si l’écouteur ne le voyait pas, l’écran de chargement restait sans fin.
    const prepare = (wait: number) =>
      ensureProfile()
        .then((profile) => alive && !isClosingAccount() && setLastDog((known) => known ?? profile))
        .catch((error) => {
          console.error('Création du profil impossible', error)
          if (alive) timer = setTimeout(() => prepare(Math.min(60_000, wait * 2)), wait)
        })
    void prepare(3000)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [dog, online])

  // R-086 : les « communes » trop grandes gardées avant le correctif sont retirées une fois (le cache peut être lu
  // avant le serveur : chaque document n’est demandé qu’une fois par ouverture).
  const removedCommunes = useRef(new Set<string>())
  useEffect(() => {
    const fresh = communes?.filter((c) => !removedCommunes.current.has(c.id)) ?? []
    for (const c of fresh) removedCommunes.current.add(c.id)
    if (fresh.length) removeOversizedCommunes(fresh)
  }, [communes])

  const shownDog = dog === null && !isClosingAccount() ? lastDog : dog
  const data = useMemo<Data | null>(() => {
    const dog = shownDog
    if (!dog || !events || !weights || !entries || !documents || !sessions || !exposures || !bossProgress || !xpLog || !dailyQuests || !bones || !inventory || !fog || !communes || !walks) return null
    const pendingCount = [dog, ...events, ...weights, ...entries, ...documents, ...sessions, ...exposures, ...bossProgress].filter((item) => item.pending).length
    const progressById = Object.fromEntries(bossProgress.map((p) => [p.id, p]))
    // Tant que le nom n’est pas donné, l’interface dit « Votre chien ».
    const aged = { ...dog, traits: withAgeTraits(dog.traits ?? [], dog.birthDate, todayISO()) }
    const named = dog.name?.trim() ? aged : { ...aged, name: 'Votre chien', unnamed: true }
    // Sans jardin : les textes du dressage parlent de couloir, palier, parc vide.
    setNoGarden(dog.garden === 'Non')
    setFemale(isFemale(dog.sex))
    return { dog: named, events, weights, entries, documents, sessions, exposures, bossProgress: progressById, xpLog, dailyQuests, bones, inventory, fog, communes, walks, usage, watchSyncedAt, pendingCount, online }
  }, [shownDog, events, weights, entries, documents, sessions, exposures, bossProgress, xpLog, dailyQuests, bones, inventory, fog, communes, walks, usage, watchSyncedAt, online])

  if (!data) return <>{fallback(dog === null && !online)}</>
  return <DataContext.Provider value={data}>{children}</DataContext.Provider>
}
