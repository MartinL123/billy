// T-159 : la démo sans compte. Ce fichier prend la place de `firebase/firestore` dans ce build-là (vite.config.ts) : les
// mêmes fonctions, mais tout vit dans la mémoire de la page. Rien n’est lu ni envoyé en ligne ; recharger efface tout.
// Seulement ce que l’app utilise : une fonction qui manque fait échouer le build de la démo.

type Data = Record<string, unknown>
const documents = new Map<string, Data>()

/** Remplit la mémoire, avant que l’app s’ouvre. */
export function fill(docs: Iterable<[path: string, data: Data]>): void {
  for (const [path, data] of docs) documents.set(path, clean(data) as Data)
}

// ——— Les valeurs ———

export class Bytes {
  private readonly bytes: Uint8Array
  private constructor(bytes: Uint8Array) {
    this.bytes = bytes
  }
  static fromUint8Array = (bytes: Uint8Array) => new Bytes(bytes)
  toUint8Array = () => this.bytes
}

export class Timestamp {
  private readonly ms: number
  constructor(ms: number) {
    this.ms = ms
  }
  static fromMillis = (ms: number) => new Timestamp(ms)
  toMillis = () => this.ms
}

/** Un ordre (« ajouter », « effacer »…) appliqué à la valeur déjà là. */
class Change {
  readonly apply: (before: unknown) => unknown
  constructor(apply: (before: unknown) => unknown) {
    this.apply = apply
  }
}
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : [])
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
export const deleteField = () => new Change(() => undefined)
export const increment = (by: number) => new Change((before) => (typeof before === 'number' ? before : 0) + by)
export const arrayUnion = (...items: unknown[]) => new Change((before) => items.reduce<unknown[]>((all, item) => (all.some((x) => same(x, item)) ? all : [...all, item]), list(before)))
export const arrayRemove = (...items: unknown[]) => new Change((before) => list(before).filter((x) => !items.some((item) => same(x, item))))

const isMap = (value: unknown): value is Data => typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype

/** Une copie sans les champs `undefined`, comme `ignoreUndefinedProperties` ; les ordres s’appliquent à `before`. */
function clean(value: unknown, before?: unknown): unknown {
  if (value instanceof Change) return value.apply(before)
  if (Array.isArray(value)) return value.map((item) => clean(item))
  if (!isMap(value)) return value
  const old = isMap(before) ? before : {}
  return Object.fromEntries(
    Object.entries(value)
      .map(([key, item]) => [key, clean(item, old[key])] as const)
      .filter(([, item]) => item !== undefined),
  )
}

/** `setDoc(…, { merge: true })` : les champs donnés remplacent, les autres restent, à tous les niveaux. */
function merge(before: Data, change: Data): Data {
  const next = { ...before }
  for (const [key, value] of Object.entries(change)) {
    if (value === undefined) continue
    const merged = isMap(value) ? merge(isMap(before[key]) ? before[key] : {}, value) : clean(value, before[key])
    if (merged === undefined) delete next[key]
    else next[key] = merged
  }
  return next
}

/** `updateDoc` : « a.b.c » change ce seul champ ; une clé simple le remplace en entier. */
function update(before: Data, change: Data): Data {
  let next = before
  const setAt = (data: Data, [key, ...rest]: string[], value: unknown): Data => {
    const copy = { ...data }
    const result = rest.length ? setAt(isMap(data[key!]) ? data[key!] as Data : {}, rest, value) : clean(value, data[key!])
    if (result === undefined) delete copy[key!]
    else copy[key!] = result
    return copy
  }
  for (const [key, value] of Object.entries(change)) if (value !== undefined) next = setAt(next, key.split('.'), value)
  return next
}

// ——— Les adresses ———

export interface CollectionReference {
  type: 'collection'
  path: string
}
export interface DocumentReference {
  type: 'document'
  path: string
  id: string
}
type Test = (doc: DocumentSnapshot) => boolean
export interface Query {
  type: 'query'
  path: string
  tests: Test[]
  order?: { field: string; direction: 'asc' | 'desc' }
}
type Source = CollectionReference | Query

const root = { type: 'firestore', path: '' } as const
type Parent = typeof root | CollectionReference | DocumentReference
const join = (parent: Parent, parts: string[]) => [parent.path, ...parts].filter(Boolean).join('/')

export const collection = (parent: Parent, ...parts: string[]): CollectionReference => ({ type: 'collection', path: join(parent, parts) })
export function doc(parent: Parent, ...parts: string[]): DocumentReference {
  const path = join(parent, parts.length ? parts : [crypto.getRandomValues(new Uint32Array(4)).join('')])
  return { type: 'document', path, id: path.slice(path.lastIndexOf('/') + 1) }
}

const DOCUMENT_ID = '__name__'
export const documentId = () => DOCUMENT_ID
const valueAt = (snap: DocumentSnapshot, field: string) => (field === DOCUMENT_ID ? snap.id : field.split('.').reduce<unknown>((value, key) => (isMap(value) ? value[key] : undefined), snap.data()))

type Constraint = { test: Test } | { order: NonNullable<Query['order']> }
export const where = (field: string, op: '==' | '>=', value: string): Constraint => ({
  test: (snap) => {
    const found = valueAt(snap, field)
    return op === '==' ? found === value : typeof found === 'string' && found >= value
  },
})
export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc'): Constraint => ({ order: { field, direction } })
export const query = (source: Source, ...constraints: Constraint[]): Query => ({
  type: 'query',
  path: source.path,
  tests: constraints.flatMap((c) => ('test' in c ? [c.test] : [])),
  order: constraints.flatMap((c) => ('order' in c ? [c.order] : []))[0],
})

// ——— Lire ———

const metadata = { fromCache: false, hasPendingWrites: false }

export class DocumentSnapshot {
  readonly metadata = metadata
  readonly ref: DocumentReference
  readonly id: string
  private readonly value: Data | undefined
  constructor(ref: DocumentReference) {
    this.ref = ref
    this.id = ref.id
    this.value = documents.get(ref.path)
  }
  exists = () => this.value !== undefined
  data = () => this.value
}

export interface QuerySnapshot {
  docs: DocumentSnapshot[]
  size: number
  empty: boolean
  metadata: typeof metadata
  forEach: (each: (doc: DocumentSnapshot) => void) => void
}

function read(source: Source): QuerySnapshot {
  const start = `${source.path}/`
  let docs = [...documents.keys()]
    .filter((path) => path.startsWith(start) && !path.slice(start.length).includes('/'))
    .sort()
    .map((path) => new DocumentSnapshot(doc(root, path)))
  if (source.type === 'query') {
    docs = docs.filter((snap) => source.tests.every((test) => test(snap)))
    const { order } = source
    if (order) {
      const sign = order.direction === 'asc' ? 1 : -1
      // Comme Firestore : un document sans ce champ n’est pas dans la liste.
      docs = docs.filter((snap) => valueAt(snap, order.field) !== undefined).sort((a, b) => sign * (String(valueAt(a, order.field)) < String(valueAt(b, order.field)) ? -1 : 1))
    }
  }
  return { docs, size: docs.length, empty: docs.length === 0, metadata, forEach: (each) => docs.forEach(each) }
}

export const getDoc = async (ref: DocumentReference) => new DocumentSnapshot(ref)
export const getDocFromServer = getDoc
export async function getDocFromCache(ref: DocumentReference) {
  const snap = new DocumentSnapshot(ref)
  if (!snap.exists()) throw new Error('Absent de la mémoire')
  return snap
}
export const getDocs = async (source: Source) => read(source)
export const getDocsFromServer = getDocs
export const getDocsFromCache = getDocs

export const sum = (field: string) => field
export async function getAggregateFromServer(source: Source, fields: Record<string, string>) {
  const { docs } = read(source)
  const totals = Object.fromEntries(Object.entries(fields).map(([name, field]) => [name, docs.reduce((total, snap) => total + Number(valueAt(snap, field) ?? 0), 0)]))
  return { data: () => totals }
}

// ——— Écouter ———

const listeners = new Map<object, { path: string; tell: () => void }>()

/** Le plus simple : après une écriture, chaque écouteur de ce dossier relit la mémoire. */
function changed(paths: string[]): void {
  const touched = new Set(paths.flatMap((path) => [path, path.slice(0, path.lastIndexOf('/'))]))
  for (const { path, tell } of [...listeners.values()]) if (touched.has(path)) tell()
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Listener = (snap: any) => void
export function onSnapshot(target: Source | DocumentReference, ...rest: (object | Listener)[]): () => void {
  const listener = rest.find((arg): arg is Listener => typeof arg === 'function')!
  const key = {}
  // Comme Firestore : jamais pendant l’appel, et plus rien une fois arrêté.
  const tell = () => queueMicrotask(() => listeners.has(key) && listener(target.type === 'document' ? new DocumentSnapshot(target) : read(target)))
  listeners.set(key, { path: target.path, tell })
  tell()
  return () => void listeners.delete(key)
}

// ——— Écrire ———

type Write = () => string

const setting = (ref: DocumentReference, data: Data, options?: { merge?: boolean }): Write => () => {
  const before = documents.get(ref.path)
  documents.set(ref.path, options?.merge ? merge(before ?? {}, data) : (clean(data) as Data))
  return ref.path
}
const updating = (ref: DocumentReference, data: Data): Write => () => {
  const before = documents.get(ref.path)
  if (!before) throw new Error(`Rien à modifier : ${ref.path}`)
  documents.set(ref.path, update(before, data))
  return ref.path
}
const deleting = (ref: DocumentReference): Write => () => {
  documents.delete(ref.path)
  return ref.path
}
const run = async (...writes: Write[]) => changed(writes.map((write) => write()))

export const setDoc = (ref: DocumentReference, data: Data, options?: { merge?: boolean }) => run(setting(ref, data, options))
export const updateDoc = (ref: DocumentReference, data: Data) => run(updating(ref, data))
export const deleteDoc = (ref: DocumentReference) => run(deleting(ref))

export function writeBatch(_db?: unknown) {
  const writes: Write[] = []
  return {
    set: (ref: DocumentReference, data: Data, options?: { merge?: boolean }) => void writes.push(setting(ref, data, options)),
    update: (ref: DocumentReference, data: Data) => void writes.push(updating(ref, data)),
    delete: (ref: DocumentReference) => void writes.push(deleting(ref)),
    commit: () => run(...writes),
  }
}
export async function runTransaction<T>(_db: unknown, work: (transaction: ReturnType<typeof writeBatch> & { get: typeof getDoc }) => Promise<T>): Promise<T> {
  const batch = writeBatch()
  const result = await work({ ...batch, get: getDoc })
  await batch.commit()
  return result
}

// ——— Ouvrir : rien à préparer ———

export const initializeFirestore = () => root
export const waitForPendingWrites = async () => undefined
export const connectFirestoreEmulator = () => undefined
export const persistentLocalCache = () => undefined
export const persistentMultipleTabManager = () => undefined
export const CACHE_SIZE_UNLIMITED = -1
