import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { CheckIcon } from '../../components/Icons'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { outingsNote } from '../../lib/home'
import { minutesLabel } from '../../lib/journalTab'
import { outingId } from '../../lib/notedOutings'
import { useToday } from '../../lib/useToday'
import { slotWalkId, type WalkDayPlan } from '../../lib/walkDay'
import { formatHour, type WalkSlot, type WalkTimes } from '../../lib/walks'

const NAMES: Record<WalkSlot, [box: string, full: string]> = { matin: ['Matin', 'du matin'], midi: ['Midi', 'de midi'], soir: ['Soir', 'du soir'] }

/**
 * « Ses sorties » (T-136, révision du 28 décembre 2026) : trois cases. Pleine : la sortie est notée, elle s’ouvre dans le
 * Journal. Vide : un toucher ouvre « Combien de temps ? ».
 */
export function OutingsCard({ plan, times, advised, onNote }: { plan: WalkDayPlan; times: WalkTimes; advised?: number; onNote: (slot: WalkSlot) => void }) {
  const { entries, online } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  // Une sortie notée à l’instant dessine sa coche ; celles d’avant sont déjà là.
  const [before] = useState(() => new Set(plan.slots.filter((s) => s.state === 'faite').map((s) => s.slot)))
  const allDone = plan.slots.every((s) => s.state === 'faite')
  const note = outingsNote(allDone, advised)

  return (
    <section aria-label="Ses sorties" className="card flex flex-col gap-3 p-[18px]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h3 className="font-display text-size-title leading-tight font-bold">Ses sorties</h3>
        {note && <p className="text-size-regular text-discret">{note}</p>}
      </div>
      <div className="grid grid-cols-3 gap-2 [.texte-tres-grand_&]:grid-cols-1">
        {plan.slots.map(({ slot, state, minutes }) => {
          const [name, full] = NAMES[slot]
          const body = (line: ReactNode) => (
            <>
              {name}
              <span className="flex items-center gap-1 text-size-regular font-semibold text-primary">{line}</span>
            </>
          )
          const box = 'flex min-h-[84px] flex-col items-center justify-center gap-0.5 rounded-field border-[1.5px] border-solid px-1 text-center text-size-large leading-tight font-bold text-primary-dark no-underline'
          if (state === 'faite') {
            const walkId = slotWalkId(entries, today, slot, times)
            const time = minutes ? minutesLabel(minutes) : ''
            // Une ancienne coche sans durée n’a pas de détail à ouvrir.
            const to = walkId ? `/souvenir/${walkId}` : minutes ? `/sortie/${encodeURIComponent(outingId(today, slot))}` : undefined
            const cls = `${box} border-primary-soft bg-primary-soft ${before.has(slot) ? '' : 'sortie-notee check-draw'}`
            const inside = body(
              <>
                <CheckIcon size={16} strokeWidth={2.5} />
                {time || 'Faite'}
              </>,
            )
            return to ? (
              <Link key={slot} to={to} state={{ retour: 'Aujourd’hui' }} aria-label={`Sortie ${full}, faite${time ? `, ${time}` : ''}. Ouvrir`} className={`tap ${cls}`}>
                {inside}
              </Link>
            ) : (
              <div key={slot} className={cls}>
                {inside}
              </div>
            )
          }
          return readOnly ? (
            <div key={slot} className={`${box} border-line-strong bg-surface`}>
              {body(`Vers ${formatHour(times[slot])}`)}
            </div>
          ) : (
            <button key={slot} type="button" onClick={() => onNote(slot)} aria-label={`Noter la sortie ${full}`} className={`tap ${box} border-line-strong bg-surface`}>
              {body('+ Noter')}
            </button>
          )
        })}
      </div>
      {!online && plan.slots.some((s) => s.state === 'faite') && <p className="text-size-regular text-discret">Sans réseau{'\u00a0'}: vos ajouts partiront au retour de la connexion.</p>}
    </section>
  )
}
