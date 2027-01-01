import { beforeEach, describe, expect, it, vi } from 'vitest'
import { arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, fill, getDoc, getDocFromCache, getDocs, increment, initializeFirestore, onSnapshot, orderBy, query, runTransaction, setDoc, updateDoc, where, writeBatch } from './firestore'

const db = initializeFirestore()
const at = (id: string) => doc(db, 'users', 'demo', 'notes', id)
const notes = collection(db, 'users', 'demo', 'notes')
const read = async (id: string) => (await getDoc(at(id))).data()

describe('la mémoire de la démo se comporte comme Firestore', () => {
  beforeEach(async () => {
    for (const { ref } of (await getDocs(notes)).docs) await deleteDoc(ref)
  })

  it('écrit, remplace, et oublie les champs undefined', async () => {
    await setDoc(at('a'), { date: '2026-01-02', x: 1, y: undefined })
    expect(await read('a')).toEqual({ date: '2026-01-02', x: 1 })
    await setDoc(at('a'), { z: 2 })
    expect(await read('a')).toEqual({ z: 2 })
  })

  it('fusionne à tous les niveaux, avec les ordres imbriqués', async () => {
    await setDoc(at('a'), { usage: { bytes: 5, other: true }, list: [1] })
    await setDoc(at('a'), { usage: { bytes: increment(3) }, list: arrayUnion(1, 2) }, { merge: true })
    expect(await read('a')).toEqual({ usage: { bytes: 8, other: true }, list: [1, 2] })
  })

  it('updateDoc change un seul champ pointé, efface, et refuse un document absent', async () => {
    await setDoc(at('a'), { route: { pace: [1], stops: [] }, tags: ['x', 'y'], gone: 1 })
    await updateDoc(at('a'), { 'route.pace': [2], tags: arrayRemove('x'), gone: deleteField() })
    expect(await read('a')).toEqual({ route: { pace: [2], stops: [] }, tags: ['y'] })
    await expect(updateDoc(at('absent'), { x: 1 })).rejects.toThrow()
    await expect(getDocFromCache(at('absent'))).rejects.toThrow()
  })

  it('trie, filtre, et laisse de côté les sous-dossiers et les documents sans date', async () => {
    fill([['users/demo/notes/b', { date: '2026-01-03' }], ['users/demo/notes/a', { date: '2026-01-01' }], ['users/demo/notes/c', {}], ['users/demo/notes/a/chunks/0', { date: '2026-01-09' }]])
    const ids = async (source: Parameters<typeof getDocs>[0]) => (await getDocs(source)).docs.map((d) => d.id)
    expect(await ids(notes)).toEqual(['a', 'b', 'c'])
    expect(await ids(query(notes, orderBy('date', 'desc')))).toEqual(['b', 'a'])
    expect(await ids(query(notes, where('date', '>=', '2026-01-02')))).toEqual(['b'])
  })

  it('prévient une fois par lot, et plus rien une fois arrêté', async () => {
    const seen = vi.fn()
    const stop = onSnapshot(notes, { includeMetadataChanges: true }, seen)
    await Promise.resolve()
    expect(seen).toHaveBeenCalledTimes(1)
    const batch = writeBatch()
    batch.set(at('a'), { x: 1 })
    batch.set(at('b'), { x: 1 })
    await batch.commit()
    await Promise.resolve()
    expect(seen).toHaveBeenCalledTimes(2)
    expect(seen.mock.lastCall?.[0].size).toBe(2)
    stop()
    await deleteDoc(at('a'))
    await Promise.resolve()
    expect(seen).toHaveBeenCalledTimes(2)
  })

  it('une transaction lit puis écrit', async () => {
    await runTransaction(db, async (t) => {
      if (!(await t.get(at('a'))).exists()) t.set(at('a'), { x: 1 })
    })
    expect(await read('a')).toEqual({ x: 1 })
  })
})
