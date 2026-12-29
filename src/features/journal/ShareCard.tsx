import { APP_NAME } from '../../appName'
import { useEffect, useState, type ReactNode } from 'react'
import { POSTCARD_H, POSTCARD_W } from '../../lib/postcard'

/**
 * Une image déjà composée et son bouton (T-143) : « Partager » ouvre la feuille de partage du téléphone ; sans elle (la
 * plupart des ordinateurs), « Enregistrer l’image » la télécharge. Rien n’est publié. Quand le dessin change, l’appelant
 * change `key` : l’image d’avant ne part jamais avec ce qu’on vient de cacher.
 */
export function ShareCard({ draw, alt, fileName, children }: { draw: () => Promise<Blob>; alt: string; fileName: string; /** Les réglages, au-dessus du bouton. */ children?: ReactNode }) {
  const [image, setImage] = useState<{ blob: Blob; url: string }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [note, setNote] = useState<string>()

  useEffect(() => {
    let live = true
    let url: string | undefined
    setImage(undefined)
    setFailed(false)
    draw()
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
    // Le dessin ne change qu’avec `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt])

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
    <div className="cols">
      <div className="col">
        <div className="mx-auto flex aspect-[4/5] w-full max-w-[min(300px,34dvh)] items-center justify-center overflow-hidden rounded-card bg-surface shadow-panel md:max-w-[400px]">
          {image ? (
            <img src={image.url} width={POSTCARD_W} height={POSTCARD_H} alt={alt} className="size-full" />
          ) : (
            <p role="status" className="px-6 text-center text-size-large text-muted">
              {failed ? 'La photo n’a pas pu se charger. Vérifiez votre connexion.' : 'La carte se prépare…'}
            </p>
          )}
        </div>
      </div>
      <div className="col">
        {children}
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
        <p role={note ? 'alert' : undefined} className="m-0 text-center text-size-regular leading-snug text-balance text-discret">
          {note ?? `${APP_NAME} n’ajoute aucun lieu sur l’image. Vous choisissez à qui l’envoyer.`}
        </p>
      </div>
    </div>
  )
}
