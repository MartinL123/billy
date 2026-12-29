import { DEMO_UID } from './auth'
import { fill } from './firestore'
import { osloDocs } from './oslo'
import { withPictures } from './pictures'

/** Un stockage qui s’oublie : la démo n’écrit rien dans le navigateur, et ne lit rien de l’app si elle est sur le même site. */
function forgetful(): Storage {
  const values = new Map<string, string>()
  return {
    get length() {
      return values.size
    },
    key: (n) => [...values.keys()][n] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, String(value)),
    removeItem: (key) => void values.delete(key),
    clear: () => values.clear(),
  }
}

/** Avant d’ouvrir l’app : Oslo dans la mémoire de la page (T-159). */
export function start(): void {
  for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { value: forgetful(), configurable: true })
  fill(withPictures(osloDocs()).map(([path, data]) => [`users/${DEMO_UID}/${path}`, data]))
}
