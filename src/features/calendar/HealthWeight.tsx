import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronRightIcon } from '../../components/Icons'
import { Pending } from '../../components/Pending'
import { useData } from '../../firebase/store'
import type { Weight, WithId } from '../../firebase/types'
import { formatLong, formatShort, parseISO } from '../../lib/dates'
import { useToday } from '../../lib/useToday'
import { SubScreen } from './SubScreen'
import { WeightChart } from './WeightChart'
import { formatKg, WeightSheet } from './WeightSheet'
import { useReadOnly } from '../../firebase/viewer'

/** Le poids : la courbe, les pesées, « Ajouter une pesée ». */
export default function HealthWeight() {
  const readOnly = useReadOnly()
  const { weights } = useData()
  const today = useToday()
  // Depuis la carte « Pesée du mois » (?ajouter=1) : la pesée s’ouvre tout de suite (T-013).
  // Le paramètre est retiré tout de suite : un retour ou un rechargement ne rouvre pas la pesée (T-026).
  const [params, setParams] = useSearchParams()
  const [weightSheet, setWeightSheet] = useState<{ editing?: WithId<Weight> } | null>(() => (params.get('ajouter') ? {} : null))
  useEffect(() => {
    if (params.has('ajouter')) setParams({}, { replace: true })
    // Une seule fois, à l’ouverture.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const lastWeight = weights[0]
  const year = parseISO(today).y
  return (
    <SubScreen
      title="Poids"
      info={
        <div className="flex flex-1 flex-wrap items-end justify-between gap-x-4">
          <p className="text-size-medium text-body">{lastWeight ? `Pesé le ${formatShort(lastWeight.date, year)}` : 'Aucune pesée pour l’instant'}</p>
          {lastWeight && (
            <p className="font-display text-size-figure leading-tight font-bold whitespace-nowrap tabular-nums">
              {formatKg(lastWeight.kg)} <span className="font-sans text-base font-semibold text-body">kg</span>
            </p>
          )}
        </div>
      }
    >
      <section className="card flex flex-col gap-3 p-4 md:grid md:grid-cols-2 md:items-start md:gap-x-10 md:p-6">
        <div className="flex flex-col gap-3">
          {!lastWeight && <p className="text-size-large leading-[1.4]">Quelques pesées suffisent{'\u00a0'}: sa courbe se dessine ici.</p>}
          {lastWeight && <Pending show={lastWeight.pending} />}
          <WeightChart weights={weights} />
        </div>
        <div className="flex flex-col gap-3">
          {weights.length > 0 && (
            <div className="flex flex-col">
              {weights.slice(0, 5).map((weight) => (
                <button
                  key={weight.id}
                  type="button"
                  aria-label={`${formatKg(weight.kg)} kg le ${formatLong(weight.date)}. Modifier cette pesée`}
                  disabled={readOnly}
                  onClick={() => setWeightSheet({ editing: weight })}
                  className="flex min-h-12 items-center gap-3 border-0 border-t border-solid border-divider bg-transparent px-0 text-left text-size-large text-text"
                >
                  <span className="flex-1">{formatShort(weight.date, year)}</span>
                  <span className="font-semibold">{formatKg(weight.kg)} kg</span>
                  <ChevronRightIcon size={20} className="shrink-0 text-chevron" />
                </button>
              ))}
            </div>
          )}
          {!readOnly && (
            <button type="button" onClick={() => setWeightSheet({})} className="btn btn-tertiary w-full">
              Ajouter une pesée
            </button>
          )}
        </div>
      </section>

      {weightSheet && <WeightSheet today={today} weights={weights} editing={weightSheet.editing} onClose={() => setWeightSheet(null)} />}
    </SubScreen>
  )
}
