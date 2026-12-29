import { useEffect, useState } from 'react'
import { Sheet } from '../../components/Sheet'
import { PICKABLE_MOMENTS, type RouteMoment } from '../../lib/route'
import { streetName } from '../../lib/street'
import { MomentIcon } from './momentIcons'

/** « Qu’est-ce qui s’est passé ici ? » : un repère sur le tracé, avec la rue si elle est connue. */
export function PlaceMoment({ at, onPlace, onCancel }: { at: { lat: number; lng: number }; onPlace: (type: RouteMoment['type'], note: string, street?: string) => void; onCancel: () => void }) {
  const [type, setType] = useState<RouteMoment['type'] | null>(null)
  const [note, setNote] = useState('')
  const [street, setStreet] = useState<string>()
  // Le bouton reste actif (lisible) ; le toucher trop tôt dit ce qui manque.
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let live = true
    streetName(at.lat, at.lng).then((name) => live && setStreet(name))
    return () => {
      live = false
    }
  }, [at.lat, at.lng])
  // Une note libre n’a de sens qu’avec un mot.
  const ready = type !== null && (type !== 'note' || note.trim().length > 0)
  return (
    <Sheet label="Qu’est-ce qui s’est passé ici ?" onClose={onCancel}>
      <div className="mt-1 flex flex-col gap-0.5">
        <h2 className="title-section">Qu’est-ce qui s’est passé ici ?</h2>
        {street && <p className="text-size-regular font-semibold text-muted">{street}</p>}
        {street && <p className="source-note">Lieux © OpenStreetMap</p>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {PICKABLE_MOMENTS.map((m) => {
          const on = type === m.id
          return (
            <button key={m.id} type="button" aria-pressed={on} onClick={() => setType(m.id)} className="flex min-h-14 items-center gap-2.5 rounded-field border-[3px] border-solid px-2.5 text-left text-size-medium leading-tight font-bold" style={on ? { background: m.color, borderColor: m.color, color: '#FFFFFF' } : { background: '#FFFFFF', borderColor: m.color, color: m.color }}>
              <MomentIcon type={m.id} size={30} />
              {m.label}
            </button>
          )
        })}
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-size-regular font-semibold">
          Un mot {type === 'note' ? '' : <span className="font-normal text-muted">(facultatif)</span>}
        </span>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={type === 'rencontre' ? 'Oslo, au bord de l’eau' : 'Un vélo est passé très près'} autoComplete="off" className="field" />
      </label>
      {missing && !ready && (
        <p role="alert" className="text-size-regular font-semibold text-danger">
          {type === null ? 'Choisissez d’abord ce qui s’est passé.' : 'Écrivez un mot pour la note libre.'}
        </p>
      )}
      <button type="button" onClick={() => (ready && type ? onPlace(type, note.trim(), street) : setMissing(true))} className="btn btn-main">
        Placer ce repère
      </button>
    </Sheet>
  )
}
