import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { APP_NAME } from '../../appName'
import { isNative } from '../../native'

const APP_URL = 'martinl123.github.io/billy'

/** L’app est-elle ouverte depuis l’icône de l’écran d’accueil ? */
// L’app iOS (Capacitor) est déjà « installée » : jamais de conseil d’installation.
export const isStandalone = () => isNative() || window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true

function Steps({ title, steps }: { title: string; steps: string[] }) {
  return (
    <section className="card flex flex-col gap-3 p-4">
      <h2 className="title-card">{title}</h2>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {steps.map((step, i) => (
          <li key={step} className="flex items-start gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-[0.8824rem] leading-none font-bold text-white">{i + 1}</span>
            <span className="text-[1rem] leading-7">{step}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** « Mettre Billy sur votre téléphone » (docs/specs/communaute.md § 2.1) : depuis la connexion et Profil › Compte. */
export function InstallGuide({ onBack, backLabel = 'Retour' }: { onBack: () => void; backLabel?: string }) {
  return (
    <div className="wide mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label={backLabel} onClick={onBack} />
      </header>
      <main className="flex flex-col gap-4 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+40px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">Mettre {APP_NAME} sur votre téléphone</h1>
          <p className="mt-1.5 text-[1rem] leading-[1.4] text-body">Pas besoin de magasin d’applications : on l’ajoute à l’écran d’accueil, comme une app.</p>
        </Terrain>
        <div className="cols">
          <Steps
            title="Sur iPhone (Safari)"
            steps={[`Ouvrez ${APP_URL} dans Safari.`, 'Touchez Partager (le carré avec une flèche vers le haut).', 'Choisissez « Sur l’écran d’accueil ».', 'Touchez « Ajouter ».']}
          />
          <Steps
            title="Sur Android (Chrome)"
            steps={[`Ouvrez ${APP_URL} dans Chrome.`, 'Touchez ⋮ en haut à droite.', 'Choisissez « Ajouter à l’écran d’accueil » ou « Installer l’application ».', 'Confirmez.']}
          />
        </div>
      </main>
    </div>
  )
}
