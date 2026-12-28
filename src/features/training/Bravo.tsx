import type { ReactNode } from 'react'
import { CloseIcon, PawIcon } from '../../components/Icons'
import { TerrainScene } from './Illustration'

/** Les empreintes de la fin de mission : où, de quelle couleur, et dans quel ordre elles se posent. */
const PAWS: { at: string; color: string; turn: number }[] = [
  { at: 'top-[4%] left-[7%]', color: 'var(--terrain-miel)', turn: -18 },
  { at: 'top-[2%] left-[33%]', color: 'var(--terrain-menthe)', turn: 8 },
  { at: 'top-[4%] left-[60%]', color: 'var(--terrain-peche)', turn: 14 },
  { at: 'top-[38%] left-[90%] land:left-[47%]', color: 'var(--terrain-ciel)', turn: 18 },
  { at: 'top-[30%] left-[70%] land:top-[70%] land:left-[45%]', color: 'var(--terrain-miel)', turn: -10 },
  { at: 'top-[62%] left-[3%] land:top-[92%]', color: 'var(--terrain-menthe)', turn: 12 },
]

/** La fin de la mission, sur le vert foncé : des empreintes, un grand bravo, puis `children` (le ressenti) sur fond blanc. */
export function Bravo({ line, onClose, children }: { line: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-primary text-white">
      {PAWS.map(({ at, color, turn }, i) => (
        <span key={at} aria-hidden="true" className={`absolute ${at}`} style={{ rotate: `${turn}deg` }}>
          <span className="patte-pose block" style={{ animationDelay: `${i * 80}ms` }}>
            <PawIcon size={30} color={color} />
          </span>
        </span>
      ))}
      <main className="mx-auto flex w-full max-w-page flex-1 flex-col md:max-w-[calc(var(--page)+2*var(--gutter))] md:justify-center md:gap-10 md:px-page md:py-10 land:grid land:grid-cols-[11fr_9fr] land:items-center land:gap-(--gap)">
        <div className="relative flex flex-1 flex-col gap-3 px-5 pt-[calc(env(safe-area-inset-top)+10px)] md:flex-none md:px-0">
          <button type="button" onClick={onClose} aria-label="Fermer la mission" className="mb-1 flex size-12 shrink-0 items-center justify-center self-end rounded-full border-0 bg-surface text-text md:fixed md:top-[calc(env(safe-area-inset-top)+24px)] md:right-(--gutter) md:z-10">
            <CloseIcon size={22} />
          </button>
          <h1 className="titre-hero">Bravo à tous les deux</h1>
          <p className="text-[1rem] leading-[1.4]">{line}</p>
          <div className="mt-auto pt-3 pb-6 md:mt-0 md:pb-0">
            <TerrainScene scene="flair" clair className="h-[min(170px,20dvh)] md:h-[230px] [.texte-grand_&]:hidden" />
          </div>
        </div>
        <section className="relative flex flex-col gap-3.5 rounded-t-[28px] bg-surface px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+16px)] text-text md:rounded-[28px] md:p-7">{children}</section>
      </main>
    </div>
  )
}
