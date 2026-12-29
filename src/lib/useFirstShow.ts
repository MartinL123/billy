import { useEffect, useState } from 'react'

/** Ce qui s’est déjà animé depuis l’ouverture de l’app. */
const shown = new Set<string>()

/** Vrai la première fois que `key` apparaît sur cet écran : une arrivée ne se rejoue pas à chaque retour sur un onglet. */
export function useFirstShow(key: string): boolean {
  const [id] = useState(() => `${window.location.hash.split('?')[0]!}·${key}`)
  const [fresh] = useState(() => !shown.has(id))
  useEffect(() => void shown.add(id), [id])
  return fresh
}
