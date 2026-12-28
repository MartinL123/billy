import { useSyncExternalStore } from 'react'

/** T-131 : iPad couché et ordinateur (même seuil que `--breakpoint-land` dans src/index.css). */
export const LAND = '(min-width: 1100px)'

/** Vrai quand l’écran répond à la requête : seulement pour ce que le CSS ne peut pas faire (ouvrir à côté, pas ailleurs). */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (changed) => {
      const media = window.matchMedia(query)
      media.addEventListener('change', changed)
      return () => media.removeEventListener('change', changed)
    },
    () => window.matchMedia(query).matches,
  )
}
