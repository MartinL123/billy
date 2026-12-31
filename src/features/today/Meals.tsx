import { useEffect, useState } from 'react'
import { buildMealsIcs } from '../../lib/ics'
import { formatTime, type ISODate } from '../../lib/dates'
import { nextMealIndex, portion, sortMeals, type Feeding } from '../../lib/feeding'
import { shareFiles } from '../../lib/share'
import { ofName } from '../../lib/gender'
import { useReadOnly } from '../../firebase/viewer'
import { MealsSheet } from './MealsSheet'

function useClock(): string {
  const read = () => new Date().toTimeString().slice(0, 5)
  const [now, setNow] = useState(read)
  useEffect(() => {
    const update = () => setNow(read())
    const timer = setInterval(update, 30_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  return now
}

/** Ration du jour, heures des repas, « Modifier ses repas », et rappels à installer dans le calendrier de l’iPhone. */
export function Meals({ dogName, feeding, today }: { dogName: string; feeding: Feeding; today: ISODate }) {
  const now = useClock()
  const readOnly = useReadOnly()
  const [editing, setEditing] = useState(false)
  const [message, setMessage] = useState('')
  const meals = sortMeals(feeding.meals)
  const grams = portion(feeding)
  const next = nextMealIndex(meals, now)

  // Une app web ne peut pas programmer de notification sur iPhone : les rappels passent par l’app Calendrier.
  const installReminders = async () => {
    const ics = buildMealsIcs(dogName, meals, grams, today)
    const outcome = await shareFiles([new File([ics], `Repas ${ofName(dogName)}.ics`, { type: 'text/calendar' })], `Repas ${ofName(dogName)}`)
    setMessage(outcome === 'downloaded' ? 'Fichier téléchargé : ouvrez-le pour ajouter les rappels au calendrier.' : '')
  }

  return (
      <section aria-label="Repas" className="card flex flex-col gap-3 p-4">
        {/* Texte agrandi : un repas par ligne, sinon les heures se chevauchent (R-056). */}
        <ul className="m-0 grid list-none gap-2 p-0 [.texte-grand_&]:grid-cols-1!" style={{ gridTemplateColumns: `repeat(${Math.max(1, meals.length)}, minmax(0, 1fr))` }}>
          {meals.map((meal, i) => {
            const isNext = i === next
            return (
              <li key={`${meal.time}-${i}`} className={`flex flex-col items-center gap-0.5 rounded-field px-1 py-2.5 text-center [.texte-grand_&]:flex-row [.texte-grand_&]:flex-wrap [.texte-grand_&]:items-baseline [.texte-grand_&]:gap-x-3 [.texte-grand_&]:px-3.5 ${isNext ? 'bg-primary-soft' : 'bg-bg'}`}>
                <span className={`font-display text-xl font-bold ${isNext ? 'text-primary-dark' : 'text-text'}`}>{formatTime(meal.time)}</span>
                <span className="text-size-caption text-muted">{meal.label}</span>
                {isNext && <span className="text-size-caption font-semibold text-primary-dark">Prochain</span>}
              </li>
            )
          })}
        </ul>
        {!readOnly && (
          <button type="button" onClick={() => setEditing(true)} className="btn btn-main">
            Modifier ses repas
          </button>
        )}
        <button type="button" onClick={() => void installReminders()} className="btn btn-tertiary">
          Ajouter à mon calendrier
        </button>
        {message && (
          <p role="status" className="text-sm text-muted">
            {message}
          </p>
        )}
        {editing && <MealsSheet feeding={feeding} onClose={() => setEditing(false)} onSaved={(moved) => setMessage(moved ? 'Rappels déjà installés ? Supprimez les anciens dans l’app Calendrier, puis touchez « Ajouter à mon calendrier ».' : '')} />}
      </section>
  )
}
