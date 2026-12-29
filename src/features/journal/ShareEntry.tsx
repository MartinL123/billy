import { useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { SWITCH } from '../../components/Form'
import { Terrain } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { modernCard } from '../../lib/carnet'
import { formatLong } from '../../lib/dates'
import { postcardFileName } from '../../lib/postcard'
import { canShareEntry, cardTitle, firstSentence } from '../../lib/souvenirCard'
import { useBack } from '../../lib/useBack'
import { ShareCard } from './ShareCard'
import { drawSouvenir } from './souvenirImage'

/**
 * « Votre carte est prête » (T-143) : le souvenir en image, déjà composé. « Partager » ouvre la feuille de partage du
 * téléphone ; sans elle (la plupart des ordinateurs), « Enregistrer l’image » la télécharge. Rien n’est publié.
 */
export default function ShareEntry() {
  const { id } = useParams()
  const { entries } = useData()
  const found = entries.find((e) => e.id === id)
  if (!found) return <Navigate to="/journal" replace />
  const entry = modernCard(found)
  if (!canShareEntry(entry)) return <Navigate to={`/souvenir/${entry.id}`} replace />
  return <Card key={entry.id} entry={entry} />
}

function Card({ entry }: { entry: { id: string; date: string; text: string; photos: { fileId: string }[] } }) {
  const { dog } = useData()
  // Ouvert depuis le panneau du Journal (grand écran), le retour y ramène.
  const backLabel = (useLocation().state as { retour?: string } | null)?.retour ?? 'Souvenir'
  const back = useBack(`/souvenir/${entry.id}`)
  const photoFileId = entry.photos[0]?.fileId
  const sentence = firstSentence(entry.text)
  const [withPhrase, setWithPhrase] = useState(true)

  const phrase = withPhrase || !photoFileId ? sentence : ''
  const title = cardTitle(dog.name, dog.birthDate, entry.date)
  const dateLine = formatLong(entry.date)

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label={backLabel} onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">Votre carte est prête</h1>
        </Terrain>
        <ShareCard key={phrase} draw={() => drawSouvenir({ photoFileId, phrase, title, dateLine })} alt={`Carte souvenir\u00a0: ${[title, phrase, dateLine].filter(Boolean).join(', ')}`} fileName={postcardFileName(entry.date, 'souvenir')}>
          {photoFileId && sentence && (
            <label className="flex min-h-14 items-center justify-between gap-3.5 rounded-button bg-surface px-4 text-[1rem] font-semibold">
              Montrer ma phrase
              <input type="checkbox" role="switch" {...SWITCH} checked={withPhrase} onChange={(e) => setWithPhrase(e.target.checked)} className="shrink-0 accent-primary" />
            </label>
          )}
        </ShareCard>
      </main>
    </div>
  )
}
