import { useEffect, useRef, useState } from 'react'
import { DangerButton } from '../../components/Buttons'
import { Terrain } from '../../components/Terrain'
import { BackLink } from '../../components/BackLink'
import { useNavigate, useParams } from 'react-router-dom'
import { ImportIcon } from '../../components/Icons'
import { Pending } from '../../components/Pending'
import { ConfirmSheet } from '../../components/Sheet'
import { deleteDocument } from '../../firebase/db'
import { loadFile } from '../../firebase/files'
import { useData } from '../../firebase/store'
import { formatLong } from '../../lib/dates'
import { openPdf, renderPdfPage } from '../../lib/pdf'
import { safeFileName, shareFiles } from '../../lib/share'
import { useBack } from '../../lib/useBack'
import { categoryLabel } from './documents'
import { Skeleton } from '../../components/Skeleton'

/** Pages d’un PDF dessinées une à une (iOS n’affiche pas un PDF multipage dans une page web). */
function PdfPages({ blob }: { blob: Blob }) {
  const container = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let alive = true
    const host = container.current
    const run = async () => {
      const pdf = await openPdf(new Uint8Array(await blob.arrayBuffer()))
      try {
        const width = Math.min(1600, (host?.clientWidth ?? 390) * Math.min(3, window.devicePixelRatio || 1))
        for (let n = 1; n <= pdf.numPages && alive; n++) {
          const canvas = await renderPdfPage(pdf, n, width)
          if (!alive || !host) break
          canvas.className = 'block w-full rounded-lg bg-white shadow-card'
          canvas.setAttribute('role', 'img')
          canvas.setAttribute('aria-label', `Page ${n} sur ${pdf.numPages}`)
          host.appendChild(canvas)
          setState('ready')
        }
      } finally {
        void pdf.loadingTask.destroy()
      }
    }
    run().catch(() => alive && setState('error'))
    return () => {
      alive = false
      host?.replaceChildren()
    }
  }, [blob])

  return (
    <>
      <div ref={container} className="flex flex-col gap-3" />
      {state === 'loading' && <p className="py-8 text-center text-muted">Ouverture du PDF…</p>}
      {state === 'error' && <p className="py-8 text-center text-danger">Ce PDF n’a pas pu être affiché. Vous pouvez quand même le partager pour l’ouvrir ailleurs.</p>}
    </>
  )
}

function ImagePages({ blobs }: { blobs: Blob[] }) {
  const [urls, setUrls] = useState<string[]>([])
  useEffect(() => {
    const created = blobs.map((blob) => URL.createObjectURL(blob))
    setUrls(created)
    return () => created.forEach((url) => URL.revokeObjectURL(url))
  }, [blobs])
  return (
    <div className="flex flex-col gap-3">
      {urls.map((url, i) => (
        <img key={url} src={url} alt={`Page ${i + 1} sur ${urls.length}`} className="block w-full rounded-lg bg-white shadow-card" />
      ))}
    </div>
  )
}

export default function DocumentView() {
  const { id } = useParams()
  const { documents, events } = useData()
  const navigate = useNavigate()
  const back = useBack('/sante')
  const document_ = documents.find((d) => d.id === id)

  const [blobs, setBlobs] = useState<Blob[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [message, setMessage] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const fileKey = document_?.fileIds.join(',')
  useEffect(() => {
    if (!fileKey) return
    let alive = true
    setBlobs(null)
    setFailed(false)
    Promise.all(fileKey.split(',').map(loadFile))
      .then((loaded) => alive && setBlobs(loaded))
      .catch(() => alive && setFailed(true))
    return () => {
      alive = false
    }
  }, [fileKey])

  if (!document_) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-page flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="title-section">Ce document n’existe plus.</h1>
        <button type="button" onClick={back} className="btn btn-main">
          Retour
        </button>
      </main>
    )
  }

  const linkedEvent = events.find((e) => e.id === document_.eventId)

  const files = () =>
    (blobs ?? []).map((blob, i) => {
      const extension = document_.kind === 'pdf' ? 'pdf' : 'jpg'
      const suffix = (blobs?.length ?? 0) > 1 ? ` ${i + 1}` : ''
      return new File([blob], `${safeFileName(document_.title)}${suffix}.${extension}`, { type: blob.type })
    })

  const share = async () => {
    setMessage('')
    const outcome = await shareFiles(files(), document_.title)
    if (outcome === 'downloaded') setMessage('Partage indisponible ici : le fichier a été téléchargé.')
  }

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label="Retour" onClick={back} />
      </header>

      <main className="flex flex-col gap-4 px-5 pb-[calc(env(safe-area-inset-bottom)+120px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen [overflow-wrap:anywhere]">{document_.title}</h1>
          <p className="mt-1 text-[0.9412rem] text-body">
            {categoryLabel(document_.category)} · {formatLong(document_.date)}
          </p>
        </Terrain>
        <div className="flex flex-col gap-1 empty:hidden">
          <Pending show={document_.pending} />
          {linkedEvent && (
            <button
              type="button"
              onClick={() => navigate(`/evenement/${linkedEvent.id}`)}
              className="btn btn-tertiary self-start text-left"
            >
              Lié à « {linkedEvent.title} »{linkedEvent.date ? ` du ${formatLong(linkedEvent.date)}` : ''}
            </button>
          )}
        </div>

        <div className="cols md:grid-cols-[5fr_3fr]">
          <div className="col">
            {failed && (
              <p className="rounded-field bg-danger-soft px-3.5 py-3 text-sm font-medium text-danger">
                Ce document n’est pas encore sur cet appareil. Reconnectez-vous à Internet pour le télécharger une première fois.
              </p>
            )}
            {!failed && !blobs && <Skeleton className="mx-auto my-4 h-[60vh] w-full rounded-field" />}
            {blobs && (document_.kind === 'pdf' && blobs[0] ? <PdfPages blob={blobs[0]} /> : <ImagePages blobs={blobs} />)}
          </div>
          <div className="col">
            <div className="dock">
              <div className="dock-in">
                <button
                  type="button"
                  disabled={!blobs}
                  aria-busy={!blobs || undefined}
                  onClick={() => void share()}
                  className="btn btn-main w-full"
                >
                  <ImportIcon size={20} />
                  Partager
                </button>
              </div>
            </div>
            <DangerButton onClick={() => setConfirmDelete(true)}>Supprimer ce document</DangerButton>
            {message && (
              <p role="status" className="text-sm text-muted">
                {message}
              </p>
            )}
          </div>
        </div>
      </main>

      {confirmDelete && (
        <ConfirmSheet
          title="Supprimer ce document ?"
          message={`« ${document_.title} » sera supprimé définitivement de l’app.`}
          confirmLabel="Supprimer"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            deleteDocument(document_, Boolean(linkedEvent))
            back()
          }}
        />
      )}
    </div>
  )
}
