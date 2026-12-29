import type { ReactNode } from 'react'
import { APP_NAME } from '../../appName'
import { PRIVATE_TEST, WALK_MAP } from '../../features'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { contactEmail, signupOpen } from '../../lib/signup'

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
    text: ['Votre e-mail et ce que vous notez sur votre chien\u00a0: profil, santé, sorties, photos et documents.', ...(signupOpen(import.meta.env) ? ['Si vous l’avez dit, la façon dont vous avez connu l’app.'] : []), 'Un journal de votre utilisation (ouvertures, exercices faits) reste aussi dans votre compte.', 'Si vous activez le rappel du soir, une adresse d’envoi pour cet appareil est gardée aussi. La notification, avec le nom de votre chien, passe par le service de votre téléphone (Apple ou Google).'],
  },
  {
    title: 'Pourquoi, et combien de temps',
    text: ['Pour faire marcher votre compte et améliorer l’app, rien d’autre.', 'Tant que votre compte existe. Vous pouvez le supprimer quand vous voulez.'],
  },
  POSITION,
  {
    title: 'Où c’est rangé',
    text: [`Chez Google (Firebase). Vous seul et les proches que vous invitez le voient. Martin, qui gère ${APP_NAME}, peut techniquement y accéder.`, 'Martin en garde aussi des copies de secours sur son ordinateur, pour pouvoir tout remettre en cas de panne.'],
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
    text: ['Dans son profil, « Supprimer mon compte » efface tout ce qui est en ligne, tout de suite et pour toujours. Les copies de secours sont remplacées ensuite, ou effacées si vous le demandez. Vous pouvez aussi modifier ou supprimer chaque élément un par un.'],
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
          {/* T-141 : l’adresse n’est montrée que si elle est réglée (VITE_CONTACT_EMAIL) ; pendant le test privé, elle est dans le message de bienvenue. */}
          <section className="flex flex-col gap-2 md:break-inside-avoid">
            <h2 className="title-section">Vos droits</h2>
            <p className="text-[1rem] leading-snug text-body">Vous pouvez demander à voir vos données, les corriger, en recevoir une copie ou les faire effacer.</p>
            <p className="text-[1rem] leading-snug text-body">
              Martin, qui a créé {APP_NAME}, en est responsable{'\u00a0'}: {contact ? 'écrivez-lui.' : 'écrivez à l’adresse de votre message de bienvenue.'} Si sa réponse ne vous convient pas, vous pouvez vous adresser à la{' '}
              <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                CNIL
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
              .
            </p>
            {contact && (
              <a href={`mailto:${contact}`} className="btn btn-tertiary break-all">
                {contact}
              </a>
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
