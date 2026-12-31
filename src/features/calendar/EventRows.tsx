import { canCheck } from '../../lib/healthScreen'
import { Link, useNavigate } from 'react-router-dom'
import { CheckIcon, ChevronRightIcon, PaperclipIcon } from '../../components/Icons'
import { Pending } from '../../components/Pending'
import { useToast } from '../../components/Toast'
import { setEventDone, undoEventDone } from '../../firebase/db'
import type { BillyEvent, WithId } from '../../firebase/types'
import { formatShort, formatTime, monthAbbr, parseISO, todayISO, weekdayAbbr, type ISODate } from '../../lib/dates'
import { isOverdue, typeInfo } from '../../lib/events'
import { doneDate } from '../../lib/health'
import { nextAfterDone, RECURRENCE_LABEL } from '../../lib/recurrence'
import { useReadOnly } from '../../firebase/viewer'

type Event = WithId<BillyEvent>

/** Coche « fait » avec confirmation discrète et possibilité d’annuler. */
export function useToggleDone() {
  const toast = useToast()
  return (event: Event) => {
    if (event.done) {
      setEventDone(event, false)
      return
    }
    const nextId = setEventDone(event, true)
    const next = nextId ? nextAfterDone(event.date, event.recurrence, todayISO()) : undefined
    toast(next ? `Fait. Prochain le ${formatShort(next, parseISO(todayISO()).y)}.` : 'Fait.', {
      label: 'Annuler',
      run: () => undoEventDone(event.id, nextId),
    })
  }
}

function DoneButton({ event, onToggle }: { event: Event; onToggle: (event: Event) => void }) {
  return (
    <button
      type="button"
      aria-label={event.done ? `Remettre à faire\u00a0: ${event.title}` : `Marquer comme fait\u00a0: ${event.title}`}
      onClick={() => onToggle(event)}
      className="btn btn-tertiary min-h-12 px-4"
    >
      {/* Un bouton dit ce qu’il fait : la liste « Faits » montre déjà que c’est fait. */}
      {!event.done && <CheckIcon size={20} />}
      {event.done ? 'Remettre à faire' : 'Marquer comme fait'}
    </button>
  )
}

function DocumentLink({ event }: { event: Event }) {
  const navigate = useNavigate()
  const first = event.documentIds?.[0]
  if (!first) return null
  return (
    <button type="button" aria-label={`Ouvrir le document joint à « ${event.title} »`} onClick={() => navigate(`/document/${first}`)} className="btn btn-tertiary min-h-12 px-4">
      <PaperclipIcon size={20} />
      Document
    </button>
  )
}

/** Ligne du calendrier : bloc date, détail, trombone, coche. */
export function CalendarEventRow({ event, today, first }: { event: Event; today: ISODate; first: boolean }) {
  const toggle = useToggleDone()
  const readOnly = useReadOnly()
  const overdue = isOverdue(event, today)
  const info = typeInfo(event.type)
  // Un rendez-vous avec une heure l’affiche en premier, sous son titre : « 10 h 30 · … ».
  const details = [
    event.time ? formatTime(event.time) : '',
    overdue ? 'À faire' : '',
    RECURRENCE_LABEL[event.recurrence],
    !event.time && event.recurrence === 'none' && !overdue ? info.label : '',
  ].filter(Boolean)
  const dateTone = overdue ? 'text-care-ink' : event.done ? 'text-muted' : ''
  // Un soin fait s’affiche au jour où il a vraiment été fait (audit R-001).
  const shown = event.done ? doneDate(event) : event.date
  const otherMonth = shown && shown.slice(0, 7) !== today.slice(0, 7)
  // V5 : on ne coche pas un soin de janvier en octobre ; la coche apparaît le jour J (ou en retard).
  // Visiteur (T-048) : il voit les soins, sans les cocher.
  const markable = !readOnly && Boolean(event.date) && (event.done || canCheck(event, today))

  return (
    <div className={`flex flex-col gap-2.5 px-4 py-3.5 ${first ? '' : 'border-t border-divider'}`}>
      <Link to={`/evenement/${event.id}`} className="flex min-h-12 min-w-0 items-center gap-3.5 text-text no-underline">
        {shown ? (
          <span className="flex w-[max(52px,1.8rem)] shrink-0 flex-col items-center text-center leading-[1.15] whitespace-nowrap">
            <span className={`text-xs font-semibold ${overdue ? 'text-care-ink' : 'text-muted'}`}>{weekdayAbbr(shown)}</span>
            <span className={`text-xl font-bold ${dateTone}`}>{parseISO(shown).d}</span>
            {otherMonth && (
              <span className="text-xs text-muted">
                {monthAbbr(shown)}
                {/* R-074 : l’année en entier, sur sa ligne, quand ce n’est pas l’année en cours. */}
                {parseISO(shown).y !== parseISO(today).y && <span className="block">{parseISO(shown).y}</span>}
              </span>
            )}
          </span>
        ) : (
          <span className="flex w-[max(52px,1.8rem)] shrink-0 justify-center text-xl font-bold text-milestone">?</span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={`text-base leading-snug hyphens-auto [overflow-wrap:anywhere] font-semibold ${event.done ? 'text-muted line-through' : ''}`}>{event.title}</span>
          <span className={`flex items-center gap-1.5 text-size-caption ${overdue ? 'font-semibold text-care-ink' : 'text-muted'}`}>
            <span className="size-2 shrink-0 rounded-full" style={{ background: info.color }} />
            <span className="truncate [.texte-grand_&]:whitespace-normal">{event.date ? details.join(' · ') : event.done ? 'Date inconnue' : 'Date à compléter'}</span>
          </span>
          <Pending show={event.pending} />
        </span>
        <ChevronRightIcon size={20} className="shrink-0 text-chevron" />
      </Link>
      {(markable || Boolean(event.documentIds?.length)) && (
        <div className="flex flex-wrap gap-2">
          {markable && <DoneButton event={event} onToggle={toggle} />}
          <DocumentLink event={event} />
        </div>
      )}
    </div>
  )
}
