import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FeelingPicker } from '../../components/FeelingPicker'
import { FileImage } from '../../components/FileImage'
import { Pending } from '../../components/Pending'
import { Stats } from '../../components/Stats'
import { setOutingFeeling } from '../../firebase/imports'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { modernCard } from '../../lib/carnet'
import { formatDayHeading } from '../../lib/dates'
import { minutesLabel, walkStats, type JournalRow } from '../../lib/journalTab'
import { parseOutingId } from '../../lib/notedOutings'
import { readRoute } from '../../lib/route'
import { canShareEntry } from '../../lib/souvenirCard'
import { formatHour, walkTimes } from '../../lib/walks'
import { MomentChips } from './EntryCard'
import { PhotoViewer } from './PhotoViewer'

/** Le moment ouvert à droite de la liste (T-131, maquettes E-Journal T, L, D) : le même contenu que son écran, sans quitter le journal. */
export function Opened({ row }: { row: JournalRow }) {
  const { dog, walks, entries } = useData()
  const readOnly = useReadOnly()
  const [viewer, setViewer] = useState<number>()
  const id = decodeURIComponent(row.to.split('/').pop() ?? '')
  const noted = row.to.startsWith('/sortie/') ? parseOutingId(id) : undefined
  const found = noted ? undefined : entries.find((e) => e.id === id)
  const entry = found && modernCard(found)
  const route = entry && readRoute(entry.route)
  const day = noted && walks.find((w) => w.date === noted.date)
  // Le titre de la ligne reprend la première phrase : le texte entier ne se répète pas s’il n’a rien de plus.
  const words = route ? entry.text.split('\n').slice(1).join('\n').trim() : (entry?.text ?? '').trim()
  const text = words === row.title ? '' : words
  const [cover, ...others] = entry?.photos ?? []
  const stats = noted
    ? [
        { value: minutesLabel(day?.noted?.[noted.slot] ?? 0), label: 'Durée' },
        { value: formatHour(day?.done?.[noted.slot] ?? walkTimes(dog.walkTimes)[noted.slot]), label: 'Départ' },
      ]
    : route
      ? walkStats(route)
      : []

  return (
    <article aria-label={row.title} className="card animate-fade overflow-hidden">
      {cover && (
        <button type="button" aria-label="Voir la photo 1 en plein écran" onClick={() => setViewer(0)} className="block w-full border-0 bg-transparent p-0">
          <FileImage fileId={cover.fileId} alt="" className="h-[360px] w-full" hideMissing />
        </button>
      )}
      <div className="flex flex-col gap-4 p-6">
        <div>
          <p className="text-size-medium text-muted">{formatDayHeading(row.date)}</p>
          <h2 className="title-mission mt-1 [overflow-wrap:anywhere]">{row.title}</h2>
        </div>
        {stats.length > 0 && <Stats items={stats} className="max-w-[360px]" />}
        {text && <p className="text-size-large leading-[1.45] whitespace-pre-wrap">{text}</p>}
        {entry && <MomentChips entry={entry} />}
        {entry && <Pending show={entry.pending} />}
        {others.length > 0 && (
          <div className="grid grid-cols-3 gap-2">
            {others.map((photo, i) => (
              <button key={photo.fileId} type="button" aria-label={`Voir la photo ${i + 2} en plein écran`} onClick={() => setViewer(i + 1)} className="block overflow-hidden rounded-field border-0 bg-transparent p-0">
                <FileImage fileId={photo.thumbFileId} alt="" className="aspect-square w-full" hideMissing />
              </button>
            ))}
          </div>
        )}
        {noted && (!readOnly || day?.feelings?.[noted.slot]) && (
          <section className="flex flex-col gap-3">
            <h3 className="title-section">Comment c’était{'\u00a0'}?</h3>
            <FeelingPicker value={day?.feelings?.[noted.slot]} disabled={readOnly} onChange={(f) => setOutingFeeling(noted.date, noted.slot, f)} />
          </section>
        )}
        {!readOnly && (
          <div className="flex flex-row-reverse justify-end gap-3">
            {entry && canShareEntry(entry) && (
              <Link to={`${row.to}/partager`} state={{ retour: 'Journal' }} className="btn btn-primary min-h-14 max-w-[200px] flex-1">
                Partager
              </Link>
            )}
            <Link to={noted ? row.to : `${row.to}/modifier`} state={{ retour: 'Journal' }} className="btn btn-secondary min-h-14 max-w-[200px] flex-1">
              Modifier
            </Link>
          </div>
        )}
      </div>
      {viewer !== undefined && entry && <PhotoViewer photos={entry.photos} start={viewer} onClose={() => setViewer(undefined)} />}
    </article>
  )
}
