import type { ReactNode } from 'react'
import type { Monde } from '../lib/shell'
import { BackLink } from './BackLink'

/*
 * Un écran de détail (ouvert depuis un onglet) a toujours la même structure :
 *
 *   <Screen>
 *     <ScreenBar back="Journal" onBack={back} />     le retour, et une action à droite si besoin
 *     <ScreenBody>
 *       <Terrain><h1 className="title-screen">…</h1></Terrain>
 *       …
 *     </ScreenBody>
 *     le bouton fixé en bas (`dock`), les feuilles
 *   </Screen>
 *
 * Les quatre onglets passent par `Shell`, les formulaires par `FormScreen`.
 */

interface ScreenProps {
  children: ReactNode
  /** Un autre terrain que celui de l’adresse (une compétence). */
  terrain?: Monde
  /** Pleine largeur même sans le menu de gauche (« Vos données et vous » avant la connexion). */
  wide?: boolean
}

export function Screen({ children, terrain, wide }: ScreenProps) {
  return (
    <div data-terrain={terrain} className={`relative mx-auto flex min-h-dvh max-w-page flex-col ${wide ? 'wide' : ''}`}>
      {children}
    </div>
  )
}

/** La barre du haut : « ‹ Journal », aligné sur le contenu, et ce qui va à droite. */
export function ScreenBar({ back, onBack, children }: { back: string; onBack: () => void; children?: ReactNode }) {
  return (
    <header className="screen-bar flex items-center justify-between px-5 md:px-page">
      <BackLink label={back} onClick={onBack} />
      {children}
    </header>
  )
}

/** La place à garder en bas sur téléphone : rien, un bouton fixé, ou un bouton et un lien. */
const ENDS = { page: 'pb-safe-10', dock: 'pb-safe-30', 'dock-double': 'pb-safe-42.5' }

export function ScreenBody({ children, end = 'page' }: { children: ReactNode; end?: keyof typeof ENDS }) {
  return <main className={`flex flex-1 flex-col gap-5 px-5 pt-1 md:gap-(--gap) md:px-page md:pb-10 ${ENDS[end]}`}>{children}</main>
}
