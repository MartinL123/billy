import { Link } from 'react-router-dom'
import { CheckIcon } from '../../components/Icons'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { outingsNote } from '../../lib/home'
import { minutesLabel } from '../../lib/journalTab'
import { outingId } from '../../lib/notedOutings'
import { useToday } from '../../lib/useToday'
import { slotWalkId, type WalkDayPlan } from '../../lib/walkDay'
import { WALK_SLOTS, type WalkSlot, type WalkTimes } from '../../lib/walks'

const tile = 'flex min-h-20 w-full flex-col items-center justify-center gap-0.5 rounded-field px-1 text-center text-[0.9412rem] font-bold text-primary-dark no-underline'

/**
 * « Ses sorties » (T-136) : trois tuiles. Faite : vert clair, sa durée, elle s’ouvre dans le Journal. À noter :
 * pointillés, « + Noter » ouvre « Combien de temps ? ».
 */
export function Outings({ plan, times, advised, onNote }: { plan: WalkDayPlan; times: WalkTimes; advised?: number; onNote: (slot: WalkSlot) => void }) {
  const { entries, online } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  const note = outingsNote(plan.slots.every((s) => s.state === 'faite'), advised)

  return (
    <section aria-labelledby="ses-sorties" className="card flex flex-col gap-3 p-[18px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="ses-sorties" className="title-section">
          Ses sorties
        </h2>
        {note && <p className="text-[0.8824rem] text-muted">{note}</p>}
      </div>
      <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
        {plan.slots.map(({ slot, state, minutes }) => {
          const label = WALK_SLOTS.find((s) => s.id === slot)!.label
          if (state === 'faite') {
            const walkId = slotWalkId(entries, today, slot, times)
            const time = minutes ? minutesLabel(minutes) : 'Faite'
            const inside = (
              <>
                {label}
                <span className="flex items-center gap-1 text-[0.8824rem] font-semibold text-primary">
                  <CheckIcon size={16} />
                  {time}
                </span>
                {!online && <span className="text-[0.7647rem] font-medium text-body">en attente</span>}
              </>
            )
            // Une ancienne coche sans durée n’a pas de détail à ouvrir.
            const to = walkId ? `/souvenir/${walkId}` : minutes ? `/sortie/${encodeURIComponent(outingId(today, slot))}` : undefined
            return (
              <li key={slot}>
                {to ? (
                  <Link to={to} state={{ retour: 'Aujourd’hui' }} aria-label={`${label}, sortie faite, ${time}. Ouvrir`} className={`tap bg-primary-soft ${tile}`}>
                    {inside}
                  </Link>
                ) : (
                  <span className={`bg-primary-soft ${tile}`}>{inside}</span>
                )}
              </li>
            )
          }
          const empty = `border-2 border-dashed border-line-strong bg-surface ${tile}`
          return (
            <li key={slot}>
              {readOnly ? (
                <span className={empty}>
                  {label}
                  <span className="text-[0.8824rem] font-semibold text-muted">Pas notée</span>
                </span>
              ) : (
                <button type="button" onClick={() => onNote(slot)} aria-label={`Noter la sortie ${slot === 'matin' ? 'du matin' : slot === 'midi' ? 'de midi' : 'du soir'}`} className={`tap ${empty}`}>
                  {label}
                  <span className="text-[0.8824rem] font-semibold text-primary">+ Noter</span>
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
