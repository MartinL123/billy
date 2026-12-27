import { APP_NAME } from '../../appName'
import { BackLink } from '../../components/BackLink'
import { contactEmail } from '../../lib/signup'

const SECTIONS = [
  {
    title: 'Ce que l’app garde',
    text: ['Votre e-mail, et ce que vous notez sur votre chien\u00a0: profil, santé, sorties, photos, documents.', 'Un journal de votre utilisation (ouvertures, exercices faits) reste dans votre compte. Il n’y a ni publicité, ni revente, ni outil de pistage.'],
  },
  {
    title: 'Où c’est rangé',
    text: ['Chez Google (Firebase). Votre compte n’est lisible que par vous et par les proches que vous invitez.', 'Martin, qui gère l’app, peut techniquement y accéder.'],
  },
  {
    title: 'La position',
    text: [
      'Elle sert à la carte et aux balades, seulement si vous l’autorisez.',
      'Pour afficher la carte, le nom des rues et des parcs et la météo, des points de vos balades ou la zone affichée partent vers OpenStreetMap, OpenFreeMap, Esri, Amazon et Open-Meteo, sans votre nom ni votre compte.',
      'Une balade n’est suivie en direct que si vous envoyez le lien à un proche.',
    ],
  },
  {
    title: 'Tout effacer',
    text: ['Dans le profil de votre chien, « Supprimer mon compte et mes données » efface tout, tout de suite et pour toujours. Vous pouvez aussi modifier ou supprimer chaque élément un par un.'],
  },
]

/** « Vos données et vous » (T-126) : la page de confidentialité, en français simple. À relire à chaque nouveau service externe. */
export function Privacy({ onBack }: { onBack: () => void }) {
  const contact = contactEmail(import.meta.env)
  return (
    <div className="mx-auto min-h-dvh max-w-[430px]">
      <header className="sticky top-0 z-10 flex items-center bg-bg px-4 pt-[calc(env(safe-area-inset-top)+4px)] pb-1">
        <BackLink label="Retour" onClick={onBack} />
      </header>
      <main className="flex flex-col gap-6 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+40px)]">
        <h1 className="title-screen">Vos données et vous</h1>
        {SECTIONS.map((s) => (
          <section key={s.title} className="flex flex-col gap-2">
            <h2 className="title-section">{s.title}</h2>
            {s.text.map((line) => (
              <p key={line} className="text-[1rem] leading-snug text-[#3F4946]">
                {line}
              </p>
            ))}
          </section>
        ))}
        {contact && (
          <section className="flex flex-col gap-2">
            <h2 className="title-section">Une question</h2>
            <p className="text-[1rem] leading-snug text-[#3F4946]">Pour demander une copie de vos données, les corriger ou les faire effacer, écrivez à Martin, responsable de {APP_NAME}. Vous pouvez aussi vous adresser à la CNIL.</p>
            <a href={`mailto:${contact}`} className="btn btn-tertiary break-all">
              {contact}
            </a>
          </section>
        )}
      </main>
    </div>
  )
}
