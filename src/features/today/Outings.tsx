import type { Stop } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { outingsNote } from '../../lib/home'
import { minutesLabel } from '../../lib/journalTab'
import { outingId } from '../../lib/notedOutings'
import { useToday } from '../../lib/useToday'
import { slotWalkId, type WalkDayPlan } from '../../lib/walkDay'
import { formatHour, type WalkSlot, type WalkTimes } from '../../lib/walks'

const NAMES: Record<WalkSlot, string> = { matin: 'du matin', midi: 'de midi', soir: 'du soir' }

/**
 * Ses trois sorties, en arrêts de la journée (T-136, « La piste »). Faite : sa durée, elle s’ouvre dans le Journal.
 * À noter : « Noter » ouvre « Combien de temps ? ».
 */
export function useOutingStops({ plan, times, advised, onNote }: { plan: WalkDayPlan; times: WalkTimes; advised?: number; onNote: (slot: WalkSlot) => void }): Stop[] {
  const { entries, online } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  const next = plan.slots.find((s) => s.state !== 'faite')?.slot

  return plan.slots.map(({ slot, state, minutes }) => {
    const title = `Sortie ${NAMES[slot]}`
    if (state === 'faite') {
      const walkId = slotWalkId(entries, today, slot, times)
      const time = minutes ? minutesLabel(minutes) : ''
      // Une ancienne coche sans durée n’a pas de détail à ouvrir.
      const to = walkId ? `/souvenir/${walkId}` : minutes ? `/sortie/${encodeURIComponent(outingId(today, slot))}` : undefined
      return { key: slot, title, done: true, detail: `${time ? `${time}, c’est fait` : 'C’est fait'}${online ? '' : ', en attente d’envoi'}`, to, label: `${title}, faite${time ? `, ${time}` : ''}. Ouvrir` }
    }
    // La durée conseillée se lit sous la prochaine sortie seulement.
    const advice = slot === next ? outingsNote(false, advised) : ''
    return {
      key: slot,
      title,
      detail: [`Vers ${formatHour(times[slot])}`, advice].filter(Boolean).join(' · '),
      action: !readOnly && (
        <button type="button" onClick={() => onNote(slot)} aria-label={`Noter la sortie ${NAMES[slot]}`} className="btn btn-secondary min-h-11 shrink-0 px-4 text-[0.9412rem] text-primary-dark">
          Noter
        </button>
      ),
    }
  })
}
