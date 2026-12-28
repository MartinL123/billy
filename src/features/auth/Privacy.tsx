import type { ReactNode } from 'react'
import { APP_NAME } from '../../appName'
import { PRIVATE_TEST, WALK_MAP } from '../../features'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { contactEmail } from '../../lib/signup'

const POSITION = WALK_MAP
  ? {
      title: 'La position',
      text: [
        'Elle sert à la carte et aux balades, seulement si vous l’autorisez.',
        'Pour afficher la carte, le nom des rues et des parcs et la météo, des points de vos balades ou la zone affichée partent vers OpenStreetMap, OpenFreeMap, Esri, Amazon et Open-Meteo, sans votre nom ni votre compte.',
        'Une balade n’est suivie en direct que si vous envoyez le lien à un proche.',
      ],
    }
  : {
      title: `Ce que ${APP_NAME} ne fait pas`,
      text: ['Pas de revente, pas de position suivie.', 'Si vous aviez enregistré des balades avec leur trajet, elles restent dans votre compte, visibles par vous et vos proches invités.'],
    }

const SECTIONS = [
  {
    title: `Ce que ${APP_NAME} garde`,
    text: ['Votre e-mail et ce que vous notez sur votre chien\u00a0: profil, santé, sorties, photos et documents.', 'Un journal de votre utilisation (ouvertures, exercices faits) reste aussi dans votre compte.'],
  },
  POSITION,
  {
    title: 'Où c’est rangé',
    text: [`Chez Google (Firebase). Vous seul et les proches que vous invitez le voient. Martin, qui gère ${APP_NAME}, peut techniquement y accéder.`],
  },
  ...(PRIVATE_TEST
    ? [
        {
          title: 'Pendant le test privé',
          text: [
            'Seulement si vous dites oui, Martin voit votre e-mail et les semaines où vous avez noté au moins une chose, pendant 4 semaines. Il s’en sert pour savoir si l’app est utile.',
            'Cette liste ne dit pas ce que vous avez noté. Elle ne contient ni texte, ni photo, ni document. Vous pouvez arrêter quand vous voulez, depuis cette page dans votre profil.',
          ],
        },
      ]
    : []),
  {
    title: 'Tout effacer',
    text: ['Dans son profil, « Supprimer mon compte » efface tout, tout de suite et pour toujours. Vous pouvez aussi modifier ou supprimer chaque élément un par un.'],
  },
]

/** « Vos données et vous » (T-126) : la page de confidentialité, en français simple. À relire à chaque nouveau service externe. */
export function Privacy({ onBack, backLabel = 'Retour', children }: { onBack: () => void; backLabel?: string; /** Depuis le profil : son espace, l’envoi en cours, l’export. */ children?: ReactNode }) {
  const contact = contactEmail(import.meta.env)
  return (
    <div className="wide mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label={backLabel} onClick={onBack} />
      </header>
      <main className="flex flex-col gap-6 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+40px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">Vos données et vous</h1>
        </Terrain>
        <div className="contents md:block md:columns-2 md:gap-10">
          {SECTIONS.map((s) => (
            <section key={s.title} className="flex flex-col gap-2 md:mb-7 md:break-inside-avoid">
              <h2 className="title-section">{s.title}</h2>
              {s.text.map((line) => (
                <p key={line} className="text-[1rem] leading-snug text-body">
                  {line}
                </p>
              ))}
            </section>
          ))}
          <div className="contents md:mb-7 md:block md:break-inside-avoid">{children}</div>
          {contact && (
            <section className="flex flex-col gap-2 md:break-inside-avoid">
              <h2 className="title-section">Une question</h2>
              <p className="text-[1rem] leading-snug text-body">Pour demander une copie de vos données, les corriger ou les faire effacer, écrivez à Martin, responsable de {APP_NAME}. Vous pouvez aussi vous adresser à la CNIL.</p>
              <a href={`mailto:${contact}`} className="btn btn-tertiary break-all">
                {contact}
              </a>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
