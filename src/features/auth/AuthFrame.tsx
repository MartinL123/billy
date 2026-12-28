import type { ReactNode } from 'react'
import { APP_PITCH } from '../../appName'
import { PawIcon } from '../../components/Icons'

/**
 * Le cadre de la présentation, de la connexion et de la création de compte (T-131) : sur téléphone, rien de plus ; sur
 * iPad debout, la promesse de l’app en vert au-dessus ; ensuite, à gauche.
 */
export function AuthFrame({ children }: { children: ReactNode }) {
  return (
    <div className="md:flex md:min-h-dvh md:flex-col land:flex-row">
      <aside className="hidden flex-col items-center justify-center gap-4 bg-primary px-10 py-12 text-center text-white md:flex land:w-[53%]">
        <span aria-hidden="true" className="flex size-[190px] items-center justify-center rounded-full border-[6px] border-solid border-white bg-white/12">
          <PawIcon size={96} color="#FFFFFF" />
        </span>
        <p className="mt-2 max-w-[460px] font-display text-[2.2353rem] leading-[1.12] font-semibold tracking-[-0.5px] text-balance">{APP_PITCH}</p>
        <p className="text-[1.0588rem] leading-[1.4]">Et chaque jour, un petit pas pensé pour lui.</p>
      </aside>
      <div className="md:flex md:flex-1 md:items-center md:justify-center md:[&>main]:mx-0 md:[&>main]:min-h-0 md:[&>main]:w-[480px] md:[&>main]:max-w-none md:[&>main]:py-10">{children}</div>
    </div>
  )
}
