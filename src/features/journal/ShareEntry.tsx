import { useEffect, useState } from 'react'
import { Navigate, useLocation, useParams } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { SWITCH } from '../../components/Form'
import { Terrain } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { modernCard } from '../../lib/carnet'
import { formatLong } from '../../lib/dates'
import { POSTCARD_H, POSTCARD_W, postcardFileName } from '../../lib/postcard'
import { canShareEntry, cardTitle, firstSentence } from '../../lib/souvenirCard'
import { useBack } from '../../lib/useBack'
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
  const [image, setImage] = useState<{ blob: Blob; url: string }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [note, setNote] = useState<string>()

  const phrase = withPhrase || !photoFileId ? sentence : ''
  const title = cardTitle(dog.name, dog.birthDate, entry.date)
  const dateLine = formatLong(entry.date)

  useEffect(() => {
    let live = true
    let url: string | undefined
    // L’image d’avant ne doit jamais partir avec une phrase qu’on vient de cacher.
    setImage(undefined)
    setFailed(false)
    drawSouvenir({ photoFileId, phrase, title, dateLine })
      .then((blob) => {
        if (!live) return
        url = URL.createObjectURL(blob)
        setImage({ blob, url })
      })
      .catch(() => live && setFailed(true))
    return () => {
      live = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [photoFileId, phrase, title, dateLine, attempt])

  const fileName = postcardFileName(entry.date, 'souvenir')
  const file = image && new File([image.blob], fileName, { type: 'image/jpeg' })
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))
  const share = async () => {
    if (!file) return
    setNote(undefined)
    try {
      await navigator.share({ files: [file] })
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) setNote('Le partage n’a pas pu s’ouvrir. Appuyez longuement sur l’image pour l’enregistrer.')
    }
  }

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label={backLabel} onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">Votre carte est prête</h1>
        </Terrain>
        <div className="cols">
          <div className="col">
            <div className="mx-auto flex aspect-[4/5] w-full max-w-[min(300px,34dvh)] items-center justify-center overflow-hidden rounded-card bg-surface shadow-panel md:max-w-[400px]">
              {image ? (
                <img src={image.url} width={POSTCARD_W} height={POSTCARD_H} alt={`Carte souvenir\u00a0: ${[title, phrase, dateLine].filter(Boolean).join(', ')}`} className="size-full" />
              ) : (
                <p role="status" className="px-6 text-center text-[1rem] text-muted">
                  {failed ? 'La photo n’a pas pu se charger. Vérifiez votre connexion.' : 'La carte se prépare…'}
                </p>
              )}
            </div>
          </div>
          <div className="col">
            {photoFileId && sentence && (
              <label className="flex min-h-14 items-center justify-between gap-3.5 rounded-button bg-surface px-4 text-[1rem] font-semibold">
                Montrer ma phrase
                <input type="checkbox" role="switch" {...SWITCH} checked={withPhrase} onChange={(e) => setWithPhrase(e.target.checked)} className="shrink-0 accent-primary" />
              </label>
            )}
            {failed ? (
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="btn btn-primary min-h-14 w-full">
                Réessayer
              </button>
            ) : image && !canShare ? (
              <a href={image.url} download={fileName} className="btn btn-primary min-h-14 w-full no-underline">
                Enregistrer l’image
              </a>
            ) : (
              <button type="button" disabled={!image} onClick={() => void share()} className="btn btn-primary min-h-14 w-full">
                Partager
              </button>
            )}
            <p role={note ? 'alert' : undefined} className="m-0 text-center text-[0.8824rem] leading-snug text-balance text-discret">
              {note ?? 'Flair n’ajoute aucun lieu sur l’image. Vous choisissez à qui l’envoyer.'}
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
