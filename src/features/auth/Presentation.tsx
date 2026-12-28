import { APP_NAME, APP_PITCH } from '../../appName'
import { Logo } from './Login'

const POINTS = [
  { icon: '🎯', title: 'Chaque jour, un petit exercice', text: 'Trois à cinq minutes, selon son âge.' },
  { icon: '🗺️', title: 'Ses sorties et ses souvenirs', text: 'Notés en deux touchers, avec vos photos.' },
  { icon: '💉', title: 'Sa santé, sans rien oublier', text: 'Vaccins, poids, ordonnances et rappels.' },
]

/**
 * Le premier écran d’un inconnu (T-126) : ce que fait l’app, puis une seule action principale.
 * Sans `onCreate` (création fermée, T-127) : on dit que l’app est en test privé, et l’action devient la connexion.
 */
export function Presentation({ onCreate, onSignIn }: { onCreate?: () => void; onSignIn: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-6 pt-[calc(env(safe-area-inset-top)+32px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
      <div className="flex flex-col items-center gap-3 text-center">
        {/* Petit écran (320 × 568) : le logo et les précisions laissent la place à l’action principale. */}
        <span className="[@media(max-height:640px)]:hidden">
          <Logo />
        </span>
        <h1 className="font-display text-[2rem] font-semibold tracking-[-0.5px]">{APP_NAME}</h1>
        <p className="text-[1.0588rem] leading-snug text-balance">{APP_PITCH}</p>
      </div>
      <ul className="m-0 mt-8 flex list-none flex-col gap-5 p-0">
        {POINTS.map((p) => (
          <li key={p.title} className="flex items-start gap-3.5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[1.4118rem]" aria-hidden="true">
              {p.icon}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="title-card">{p.title}</span>
              <span className="text-[0.8824rem] leading-snug text-muted [@media(max-height:640px)]:hidden">{p.text}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-3 pt-8">
        <p className="text-center text-[0.8824rem] text-balance text-muted">{onCreate ? 'Gratuit, sans publicité.' : `${APP_NAME} est en test privé : les accès s’ouvrent petit à petit, sur invitation.`}</p>
        {onCreate && (
          <button type="button" onClick={onCreate} className="btn btn-main">
            Créer mon compte
          </button>
        )}
        <button type="button" onClick={onSignIn} className={`btn ${onCreate ? 'btn-tertiary' : 'btn-main'}`}>
          J’ai déjà un compte
        </button>
      </div>
    </main>
  )
}
