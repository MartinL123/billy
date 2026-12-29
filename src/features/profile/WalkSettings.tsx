import { NativePickerInput } from '../../components/Form'
import { updateDog } from '../../firebase/db'
import { useData } from '../../firebase/store'
import { WALK_SLOTS, walkTimes, type WalkSlot } from '../../lib/walks'
import { isNative } from '../../native'

/** Profil › Sorties : les heures des 3 sorties du jour. Pas de rappel ici : un seul par jour, celui du soir (T-143). */
export function WalkSettings() {
  const { dog } = useData()
  const times = walkTimes(dog.walkTimes)

  const changeTime = (slot: WalkSlot, value: string) => {
    if (/^\d{2}:\d{2}$/.test(value)) updateDog({ walkTimes: { ...times, [slot]: value } })
  }

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="title-section">Sorties</h2>
      <div className="card flex flex-col gap-3 p-4">
        <p className="text-size-regular leading-snug text-muted">{isNative() ? '3 sorties par jour. Elles se cochent toutes seules avec vos balades et les sorties repérées par l’iPhone.' : '3 sorties par jour, à noter depuis l’accueil.'}</p>
        {WALK_SLOTS.map((slot) => (
          <label key={slot.id} className="flex items-center justify-between gap-3 border-t border-divider pt-3">
            <span className="text-size-large font-semibold">{slot.label}</span>
            <NativePickerInput type="time" value={times[slot.id]} onChange={(e) => changeTime(slot.id, e.target.value)} className="field min-h-12 w-[130px] px-3 text-size-large" />
          </label>
        ))}
      </div>
    </section>
  )
}
