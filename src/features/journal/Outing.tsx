import { useState } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { DangerButton } from '../../components/Buttons'
import { FeelingPicker } from '../../components/FeelingPicker'
import { PhotoIcon } from '../../components/Icons'
import { ConfirmSheet } from '../../components/Sheet'
import { Stats } from '../../components/Stats'
import { removeNotedWalk, setOutingFeeling } from '../../firebase/imports'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { formatDayHeading } from '../../lib/dates'
import { minutesLabel } from '../../lib/journalTab'
import { feelingLabel } from '../../lib/moment'
import { notedOutings } from '../../lib/notedOutings'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { formatHour, WALK_SLOTS, walkTimes } from '../../lib/walks'
import { NoteSheet } from '../today/NoteSheet'

/** Une sortie notée (T-136, maquette E-Sortie) : sa durée, comment c’était, la modifier ou la supprimer. */
export default function Outing() {
  const { id = '' } = useParams()
  const { dog, walks, entries } = useData()
  const readOnly = useReadOnly()
  const today = useToday()
  const back = useBack('/journal')
  const location = useLocation()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const times = walkTimes(dog.walkTimes)
  const outing = notedOutings(walks, entries, times).find((o) => o.id === id)
  if (!outing) return <Navigate to="/journal" replace />

  const day = walks.find((w) => w.date === outing.date)
  const doneSlots = WALK_SLOTS.filter((s) => day?.done?.[s.id])
  const rank = doneSlots.findIndex((s) => s.id === outing.slot) + 1
  const feeling = day?.feelings?.[outing.slot]
  const time = outing.time ?? times[outing.slot]

  return (
    <div className="mx-auto flex min-h-dvh max-w-page flex-col">
      <header className="screen-bar flex items-center justify-between px-5 md:px-page">
        <BackLink label={(location.state as { retour?: string } | null)?.retour ?? 'Journal'} onClick={back} />
        {!readOnly && (
          <button type="button" onClick={() => setEditing(true)} className="btn-text">
            Modifier
          </button>
        )}
      </header>
      <main className="flex flex-1 flex-col gap-4 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+24px)] md:gap-(--gap) md:px-page">
        <Terrain>
          <p className="text-[0.9412rem] text-body">{formatDayHeading(outing.date)}</p>
          <h1 className="title-screen">{outing.name}</h1>
        </Terrain>
        <div className="cols">
          <div className="col">
            <section aria-label="En chiffres" className="card p-[18px]">
              <Stats
                items={[
                  { value: minutesLabel(outing.minutes), label: 'Durée' },
                  { value: formatHour(time), label: 'Départ' },
                  { value: rank ? `${rank} sur 3` : '', label: outing.date === today ? 'Aujourd’hui' : 'Ce jour-là' },
                ]}
              />
            </section>
            {!readOnly && (
              <Link to={`/noter?quand=${outing.date}`} className="btn btn-secondary order-1 text-primary-dark md:order-none">
                <PhotoIcon size={20} />
                Ajouter une photo ou un mot
              </Link>
            )}
          </div>
          <div className="col">
            {(!readOnly || feelingLabel(feeling)) && (
              <section className="card flex flex-col gap-3 p-[18px]">
                <h2 className="title-section">Comment c’était{' '}?</h2>
                <FeelingPicker value={feeling} disabled={readOnly} onChange={(f) => setOutingFeeling(outing.date, outing.slot, f)} />
              </section>
            )}
            {!readOnly && (
              <div className="order-2 mt-auto pt-6 md:order-none md:pt-0">
                <DangerButton onClick={() => setDeleting(true)} className="w-full">
                  Supprimer cette sortie
                </DangerButton>
              </div>
            )}
          </div>
        </div>
      </main>
      {editing && <NoteSheet walk={{ date: outing.date, slot: outing.slot, time, name: outing.name, minutes: outing.minutes }} onClose={() => setEditing(false)} />}
      {deleting && (
        <ConfirmSheet
          title={'Supprimer cette sortie\u00a0?'}
          message="Elle redevient à noter."
          confirmLabel="Supprimer"
          onCancel={() => setDeleting(false)}
          onConfirm={() => {
            removeNotedWalk(outing.date, outing.slot)
            back()
          }}
        />
      )}
    </div>
  )
}
