import type { ReactNode } from 'react'
import { APP_NAME, APP_PITCH } from '../../appName'
import { HeartIcon, PhotoIcon, TargetIcon } from '../../components/Icons'
import { RoundIcon } from '../../components/Rows'
import { BigTitle, Terrain } from '../../components/Terrain'
import { Scene } from '../training/Illustration'
import { Logo } from './Login'

const POINTS: { icon: ReactNode; tone: 'vert' | 'soin' | 'or'; title: string; text: string }[] = [
  { icon: <TargetIcon />, tone: 'vert', title: 'Trois minutes par jour', text: 'Une petite mission choisie pour lui.' },
  { icon: <HeartIcon />, tone: 'soin', title: 'Sa santé, sans rien oublier', text: 'Vaccins, soins, poids et papiers.' },
  { icon: <PhotoIcon />, tone: 'or', title: 'Ses souvenirs bien rangés', text: 'Une photo, un mot, et c’est gardé.' },
]

/**
 * Le premier écran d’un inconnu (T-126, maquette E-Presentation) : ce que fait l’app, puis une seule action principale.
 * Sans `onCreate` (création fermée, T-127) : on dit que l’app est en test privé, et l’action devient la connexion.
 */
export function Presentation({ onCreate, onSignIn }: { onCreate?: () => void; onSignIn: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-page flex-col px-5 pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
      {/* Petit écran (320 × 568) : le logo, le dessin et les précisions laissent la place à l’action principale. */}
      <Terrain className="md:hidden">
        <div className="flex items-center gap-3 [@media(max-height:640px)]:hidden">
          <Logo />
          <span className="font-display text-[1.6471rem] font-bold">{APP_NAME}</span>
        </div>
        <div className="mt-6 [@media(max-height:640px)]:mt-0">
          <BigTitle mot="même endroit">{APP_PITCH}</BigTitle>
        </div>
        <p className="mt-1 text-[1.0588rem] leading-[1.4] text-body">Et chaque jour, un petit pas pensé pour lui.</p>
        <Scene scene="flair" name={APP_NAME} ground="rgba(20,63,56,.32)" className="mt-4 h-[130px] overflow-visible [.texte-grand_&]:hidden [@media(max-height:800px)]:hidden" />
      </Terrain>
      {/* Grand écran : la promesse est dans le panneau menthe. */}
      <h1 className="title-screen hidden md:block">{APP_NAME} vous guide, pas à pas</h1>
      <ul className="m-0 mt-4 flex list-none flex-col gap-4 p-0 md:mt-7 md:gap-5">
        {POINTS.map((p) => (
          <li key={p.title} className="flex items-center gap-3.5">
            <RoundIcon tone={p.tone}>{p.icon}</RoundIcon>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-[1rem] font-bold">{p.title}</span>
              <span className="text-[0.9412rem] leading-snug text-discret [@media(max-height:640px)]:hidden">{p.text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-2 pt-5 md:pt-8">
        <p className="mb-1 text-center text-[0.9412rem] text-balance text-discret">{onCreate ? 'Gratuit, sans publicité, et jamais de reproche.' : `${APP_NAME} est en test privé : les accès s’ouvrent petit à petit, sur invitation.`}</p>
        {onCreate && (
          <button type="button" onClick={onCreate} className="btn btn-main">
            Commencer
          </button>
        )}
        <button type="button" onClick={onSignIn} className={onCreate ? 'btn-text min-h-11 self-center px-4' : 'btn btn-main'}>
          J’ai déjà un compte
        </button>
      </div>
    </main>
  )
}
