import type { ReactNode } from 'react'
import { APP_NAME, APP_PITCH } from '../../appName'
import { BigTitle } from '../../components/Terrain'
import { Scene } from '../training/Illustration'

/**
 * Le cadre de la présentation, de la connexion et de la création de compte (T-131) : sur téléphone, rien de plus ; sur
 * iPad debout, la promesse de l’app sur son terrain menthe, au-dessus ; ensuite, à gauche.
 */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="md:flex md:min-h-dvh md:flex-col land:flex-row">
      <aside className="hidden flex-col justify-center gap-3 overflow-hidden bg-terrain px-10 py-10 md:flex land:w-[53%] land:gap-4">
        <BigTitle as="h2" mot="même endroit">{APP_PITCH}</BigTitle>
        <p className="text-[1.0588rem] leading-[1.4]">Et chaque jour, un petit pas pensé pour lui.</p>
        <Scene scene="flair" name={APP_NAME} ground="rgba(20,63,56,.32)" className="mt-4 h-[220px] overflow-visible land:mt-10 land:h-[270px] [@media(max-height:44em)]:hidden" />
      </aside>
      <div className="md:flex md:flex-1 md:items-center md:justify-center md:[&>main]:mx-0 md:[&>main]:min-h-0 md:[&>main]:w-[480px] md:[&>main]:max-w-none md:[&>main]:py-10">{children}</div>
    </div>
  )
}
