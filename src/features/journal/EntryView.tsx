import { useEffect, useState } from 'react'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { Stats } from '../../components/Stats'
import { WALK_MAP } from '../../features'
import { FileImage } from '../../components/FileImage'
import { Pending } from '../../components/Pending'
import { Bytes } from 'firebase/firestore'
import { shareMoment, unshareMoment, watchShared } from '../../firebase/community'
import { loadFile } from '../../firebase/files'
import { useData } from '../../firebase/store'
import { modernCard } from '../../lib/carnet'
import { formatDayHeading, formatLong } from '../../lib/dates'
import { walkStats } from '../../lib/journalTab'
import { useBack } from '../../lib/useBack'
import { MomentChips } from './EntryCard'
import { PhotoViewer } from './PhotoViewer'
import { readRoute } from '../../lib/route'
import { walkOnMap } from '../../lib/mapPanel'
import { canShareEntry } from '../../lib/souvenirCard'
import { useReadOnly } from '../../firebase/viewer'

/** Le détail d’un souvenir (balade, photo ou note). C’est ici que se trouve « Modifier ». */
export default function EntryView() {
  const readOnly = useReadOnly()
  const { id } = useParams()
  const { entries } = useData()
  const back = useBack('/journal')
  // Ouvert depuis la page Billy (T-104) : le retour dit d’où l’on vient (« Billy », « Sa journée »), comme la fiche d’une balade.
  const location = useLocation()
  const backLabel = (location.state as { retour?: string } | null)?.retour ?? 'Journal'
  const [viewer, setViewer] = useState<number | null>(null)
  const found = entries.find((e) => e.id === id)

  if (!found) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-page flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="title-section">Ce moment n’existe plus.</h1>
        <button type="button" onClick={back} className="btn btn-main">
          Retour au journal
        </button>
      </main>
    )
  }
  const entry = modernCard(found)
  const route = readRoute(entry.route)
  // Avec la carte, une balade a sa fiche dans le panneau de l’onglet Balades (R-094). Sans elle (T-136), elle garde ce
  // détail simple, avec ses chiffres : le tracé reste enregistré, il n’est pas dessiné.
  if (route && WALK_MAP) return <Navigate to={walkOnMap(entry.id)} replace state={location.state} />
  const [title, ...words] = route ? entry.text.split('\n') : ['']
  const text = route ? words.join('\n').trim() : entry.text

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label={backLabel} onClick={back} />
      </header>
      <main className="flex flex-col gap-4 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+40px)] md:px-page md:pb-10">
        <Terrain>
          {route && <p className="text-[0.9412rem] text-body">{formatDayHeading(entry.date)}</p>}
          <h1 className="title-screen [overflow-wrap:anywhere]">{route ? title || 'Balade' : `Le ${formatLong(entry.date).replace(' ', '\u00a0')}`}</h1>
        </Terrain>
        <div className="cols">
          {entry.photos.length > 0 && <div className="col">
            {entry.photos.length > 0 && (
              <div className={`order-1 grid gap-1.5 md:order-none ${entry.photos.length > 1 ? 'grid-cols-2' : ''}`}>
                {entry.photos.map((photo, i) => (
                  <button key={photo.fileId} type="button" aria-label={`Voir la photo ${i + 1} en plein écran`} onClick={() => setViewer(i)} className="block overflow-hidden rounded-field border-0 bg-transparent p-0">
                    <FileImage fileId={photo.thumbFileId} alt="" className={entry.photos.length > 1 ? 'aspect-square w-full' : 'h-[260px] w-full md:h-[380px]'} hideMissing />
                  </button>
                ))}
              </div>
            )}
          </div>}
          <div className="col">
            {route && (
              <section aria-label="En chiffres" className="card p-[18px]">
                <Stats items={walkStats(route)} />
              </section>
            )}
            <Pending show={entry.pending} />
            {text && <p className="text-[1.1176rem] leading-[1.45] whitespace-pre-wrap">{text}</p>}
            <MomentChips entry={entry} />
            {/* Visiteur (T-048) : il regarde le souvenir, sans le partager ni le modifier. */}
            {!readOnly && (
              // Gelé (T-072) : « Partager avec la meute » n’est plus proposé (SharedWithPack reste plus bas).
              <div className="order-2 mt-2 flex flex-col gap-3 md:order-none md:flex-row-reverse">
                {canShareEntry(entry) && (
                  <Link to={`/souvenir/${entry.id}/partager`} className="btn btn-primary min-h-14 md:flex-1">
                    Partager
                  </Link>
                )}
                <Link to={`/souvenir/${entry.id}/modifier`} className="btn btn-secondary min-h-14 md:flex-1">
                  Modifier
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
      {viewer !== null && <PhotoViewer photos={entry.photos} start={viewer} onClose={() => setViewer(null)} />}
    </div>
  )
}

/**
 * Gelé (T-072) : plus affiché. Partager avec la meute, toujours par un choix explicite (désactivé par défaut) : le texte, le jour et la miniature
 * de la première photo. Ni heure, ni lieu, ni ressenti, ni trajet. On peut le retirer d’un toucher.
 */
export function SharedWithPack({ entry, dogName }: { entry: { id: string; date: string; text: string; photos: { thumbFileId: string }[] }; dogName: string }) {
  const [shared, setShared] = useState(false)
  const [busy, setBusy] = useState(false)
  useEffect(() => watchShared(entry.id, setShared), [entry.id])
  const share = async () => {
    setBusy(true)
    try {
      const first = entry.photos[0]
      const thumb = first ? Bytes.fromUint8Array(new Uint8Array(await (await loadFile(first.thumbFileId)).arrayBuffer())) : undefined
      shareMoment(entry.id, { dogName, text: entry.text, date: entry.date, ...(thumb ? { photo: thumb } : {}) })
    } finally {
      setBusy(false)
    }
  }
  if (!shared)
    return (
      <button type="button" disabled={busy} onClick={share} className="btn-text min-h-12 self-start px-2 text-[0.8824rem] underline">
        Partager avec la meute
      </button>
    )
  return (
    <div className="flex items-center gap-3 rounded-field bg-primary-soft px-4 py-2">
      <span className="flex-1 text-[0.8824rem] font-semibold text-primary-dark">Partagé avec la meute</span>
      <button type="button" onClick={() => unshareMoment(entry.id)} className="btn-text min-h-11 px-3 text-[0.8824rem]">
        Retirer
      </button>
    </div>
  )
}

/** R-096 : l’ancienne adresse de « Revoir la balade » (`/souvenir/<id>/revoir`) ouvre la relecture sur la carte des Balades. */
export function ReplayRedirect() {
  const { id } = useParams()
  return <Navigate to={id ? walkOnMap(id, { replay: true }) : '/territoire'} replace />
}
