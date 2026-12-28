import { useState, type ReactNode } from 'react'
import { BonesGained } from '../../components/BoneIcon'
import { Sheet } from '../../components/Sheet'
import { useToast } from '../../components/Toast'
import { WALK_MAP } from '../../features'
import { noteWalk } from '../../firebase/imports'
import { useData } from '../../firebase/store'
import type { ISODate } from '../../lib/dates'
import { minutesLabel } from '../../lib/journalTab'
import { useToday } from '../../lib/useToday'
import { DURATION_CHOICES, preselectedDuration } from '../../lib/walkDay'
import type { WalkSlot } from '../../lib/walks'
import { isNative } from '../../native'
import { haptic } from '../../native/flair'

/** Une sortie à noter (R-044) : d’aujourd’hui, ou d’hier le matin. */
export interface ToNote {
  date: ISODate
  slot: WalkSlot
  time: string
  name: string
  advised?: number
  /** T-100 : une sortie déjà notée dont on modifie la durée. */
  minutes?: number
}

/** « Combien de temps ? » : 10, 15, 25, 35 min, 1 h ou Autre ; la durée conseillée présélectionnée. */
export function NoteSheet({ walk, onClose, children }: { walk: ToNote; onClose: () => void; /** Au-dessus de la durée : le choix de la sortie, depuis le Journal. */ children?: ReactNode }) {
  const { bones } = useData()
  const today = useToday()
  const toast = useToast()
  // Une sortie déjà notée (T-100) : sa durée présélectionnée, sinon la durée conseillée.
  const [pick, setPick] = useState<number | 'autre'>(walk.minutes ? (DURATION_CHOICES.includes(walk.minutes) ? walk.minutes : 'autre') : preselectedDuration(walk.advised))
  const [other, setOther] = useState(walk.minutes && !DURATION_CHOICES.includes(walk.minutes) ? String(walk.minutes) : '')
  const [error, setError] = useState(false)
  const minutes = pick === 'autre' ? Math.round(Number(other)) : pick
  const valid = Number.isFinite(minutes) && minutes >= 1 && minutes <= 300

  const save = () => {
    if (!valid) return setError(true)
    haptic('success')
    const gains = noteWalk({ date: walk.date, slot: walk.slot, minutes, time: walk.time }, bones, today)
    const label = `${walk.name} notée`
    const amount = gains.reduce((sum, g) => sum + g.amount, 0)
    toast(amount ? <BonesGained label={label} amount={amount} /> : label, undefined, amount ? { bones: true } : undefined)
    onClose()
  }

  const choice = (on: boolean) => `tap min-h-[52px] rounded-field border-2 border-solid text-[1rem] font-bold ${on ? 'border-primary bg-primary-soft text-primary-dark' : 'border-line-strong bg-surface text-text'}`
  return (
    <Sheet label={`Noter ${walk.name.toLowerCase()}`} onClose={onClose}>
      <div>
        <p className="eyebrow">{walk.name + (walk.date !== today ? ', hier' : '')}</p>
        <h2 className="title-section mt-1">Combien de temps ?</h2>
      </div>
      {children}
      <div role="radiogroup" aria-label="Durée de la sortie" className="grid grid-cols-3 gap-2.5">
        {DURATION_CHOICES.map((m) => (
          <button key={m} type="button" role="radio" aria-checked={pick === m} onClick={() => setPick(m)} className={choice(pick === m)}>
            {minutesLabel(m)}
          </button>
        ))}
        <button type="button" role="radio" aria-checked={pick === 'autre'} onClick={() => setPick('autre')} className={choice(pick === 'autre')}>
          Autre
        </button>
      </div>
      {pick === 'autre' && (
        <label className="flex flex-col gap-1.5 text-[0.8824rem] font-bold">
          Durée en minutes
          <input type="number" inputMode="numeric" min={1} max={300} value={other} onChange={(e) => {
              setOther(e.target.value)
              setError(false)
            }} autoFocus aria-invalid={error || undefined} aria-describedby={error ? 'duree-err' : undefined} className={`min-h-12 rounded-field border-2 border-solid px-3.5 text-[1rem] font-normal ${error ? 'border-danger' : 'border-line-strong'}`} />
        </label>
      )}
      {pick === 'autre' && error && (
        <p id="duree-err" role="alert" className="text-sm font-medium text-danger">
          Entrez une durée entre 1 et 300{'\u00a0'}min
        </p>
      )}
      {WALK_MAP && isNative() && <p className="text-[0.8235rem] leading-snug text-body">Sans tracé, cette sortie n’est pas sur la carte. Pour l’y voir, lancez la marche sur la Watch ou « Partir en balade » sur l’iPhone.</p>}
      <button type="button" onClick={save} className="btn btn-main min-h-[56px]">
        C’est noté
      </button>
    </Sheet>
  )
}
