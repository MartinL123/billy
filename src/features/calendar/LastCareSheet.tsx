import { useState } from 'react'
import { NativePickerInput } from '../../components/Form'
import { Sheet } from '../../components/Sheet'
import { recordCare } from '../../firebase/db'
import { useData } from '../../firebase/store'
import { isValidISO } from '../../lib/dates'
import { LAST_CARES, type LastCareType } from '../../lib/lastCare'
import { useToday } from '../../lib/useToday'

/** « Son dernier vaccin » (T-136) : une date, et Flair prévoit le suivant. */
export function LastCareSheet({ type, onClose, onSaved }: { type: LastCareType; onClose: () => void; onSaved: () => void }) {
  const { events } = useData()
  const today = useToday()
  const [date, setDate] = useState('')
  const care = LAST_CARES[type]
  const valid = isValidISO(date) && date <= today
  return (
    <Sheet label={care.question} onClose={onClose}>
      <h2 className="title-section">{care.question}</h2>
      <p className="text-[1rem] leading-[1.4] text-body">{care.next}</p>
      <NativePickerInput type="date" aria-label="Date" value={date} max={today} onChange={(e) => setDate(e.target.value)} className="field" />
      <button
        type="button"
        disabled={!valid}
        onClick={() => {
          recordCare(events, { type, title: care.title, date, recurrence: care.recurrence })
          onSaved()
          onClose()
        }}
        className="btn btn-main min-h-14"
      >
        Enregistrer
      </button>
    </Sheet>
  )
}
