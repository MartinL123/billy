import { getDocs } from 'firebase/firestore'
import { USER_COLLECTIONS } from './erase'
import { userCol } from './paths'

/** Les fichiers sont exportés à part ; `push` ne contient que les clés techniques des appareils. */
const SKIPPED = ['files', 'push']

/** T-140 : tout ce que le compte a écrit, par collection. Hors ligne, ce que l’appareil a gardé. */
export async function readAccount(): Promise<Record<string, unknown[]>> {
  const names = USER_COLLECTIONS.filter((name) => !SKIPPED.includes(name))
  const snaps = await Promise.all(names.map((name) => getDocs(userCol(name))))
  return Object.fromEntries(names.map((name, i) => [name, snaps[i]!.docs.map((d) => ({ id: d.id, ...d.data() }))]).filter(([, docs]) => docs!.length))
}
