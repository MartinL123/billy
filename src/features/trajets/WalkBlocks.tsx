import { useId, useState, type ReactNode } from 'react'
import { Stats } from '../../components/Stats'
import type { Route } from '../../lib/route'
import { altitudeProfile, sheetFigures, type RoutePlace, type RouteStreet } from '../../lib/walkFacts'
import { parcoursRows } from '../../lib/walkFiche'
import { hrSummary } from '../../lib/walkSheet'
import { PaceChart } from './PaceChart'

// T-102 (V6.1 § 7) : les blocs de la fiche, tous visibles (plus de « Tous les chiffres » replié). Chaque bloc ne
// s’affiche que s’il a des données ; une liste longue montre ses 5 premières lignes et « Voir tout ».

/** Au-delà de 5 lignes : les 5 premières, puis « Voir tout ». */
export const LIST_PREVIEW = 5

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="title-section">{title}</h2>
      <div className="card flex flex-col gap-3.5 p-4">{children}</div>
    </section>
  )
}

/** Une liste qui montre ses 5 premières lignes, puis « Voir tout (12) » pour le reste. */
function ShortList<T>({ items, render, label }: { items: T[]; render: (item: T, i: number) => ReactNode; label: string }) {
  const [all, setAll] = useState(false)
  const id = useId()
  const shown = all ? items : items.slice(0, LIST_PREVIEW)
  return (
    <>
      <ul id={id} aria-label={label} className="m-0 flex list-none flex-col p-0">
        {shown.map((item, i) => (
          <li key={i} className="flex min-h-11 items-center gap-2 border-b border-divider py-1.5 text-size-large leading-snug last:border-b-0">
            {render(item, i)}
          </li>
        ))}
      </ul>
      {items.length > LIST_PREVIEW && (
        <button type="button" aria-expanded={all} aria-controls={id} onClick={() => setAll(!all)} className="btn-text -my-1 -ml-1 self-start">
          {all ? 'Voir moins' : `Voir tout (${items.length})`}
        </button>
      )}
    </>
  )
}

/**
 * 4. L’allure (maquette Fiche, T-107 ; R-095) : la courbe minute par minute (glissable), puis une ligne : « 32 min
 * tranquille · 2 min rapide · 2 min à l’arrêt » ou « Marche tranquille, sans pause. ». Seulement sur un trajet daté.
 */
export function PaceBlock({ route, line, onScrub }: { route: Route; line?: string; onScrub: (at: { lat: number; lng: number } | undefined) => void }) {
  return (
    <Block title="Allure">
      <PaceChart route={route} onScrub={onScrub} />
      {line && <p className="m-0 -mt-1 text-size-small leading-snug text-muted">{line}</p>}
    </Block>
  )
}

/**
 * 6. Le parcours (maquette Fiche, T-107) : les rues dans l’ordre puis les parcs, chacun sur sa ligne, la pastille
 * alignée à droite : « nouvelle » (vert) pour une rue jamais vue, « parc » (gris) pour un parc, un square, un jardin.
 * Aucun compteur de passages.
 */
export function RouteBlock({ streets, places }: { streets: RouteStreet[]; places: RoutePlace[] }) {
  const rows = parcoursRows(streets, places)
  if (!rows.length) return null
  return (
    <Block title="Le parcours">
      <ShortList
        items={rows}
        label="Rues et lieux traversés, dans l’ordre"
        render={(row) => (
          <>
            <span className={`min-w-0 flex-1 ${row.tag === 'nouvelle' ? 'font-bold' : ''}`}>{row.name}</span>
            {row.tag && <span className={`shrink-0 rounded-full px-2 py-0.5 text-size-tiny font-bold whitespace-nowrap ${row.tag === 'nouvelle' ? 'bg-primary-soft text-primary' : 'bg-[#EEF1EF] text-muted'}`}>{row.tag}</span>}
          </>
        )}
      />
    </Block>
  )
}

/** Une petite courbe (cœur, altitude) : valeurs régulières, échelle d’au moins `minSpan`. */
function Curve({ values, color, minSpan, fill = false }: { values: number[]; color: string; minSpan: number; fill?: boolean }) {
  const min = Math.min(...values)
  const span = Math.max(minSpan, Math.max(...values) - min)
  const pts = values.map((v, i) => `${((i / Math.max(1, values.length - 1)) * 100).toFixed(1)} ${(36 - ((v - min) / span) * 32).toFixed(1)}`)
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p}`).join(' ')
  return (
    <svg width="100%" height="48" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" className="block">
      {fill && <path d={`${line} L100 40 L0 40 Z`} fill={color} opacity="0.16" />}
      <path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

/** 7. Le relief : montée, descente, profil d’altitude (si le trajet a l’altitude). */
export function ReliefBlock({ route }: { route: Route }) {
  const profile = altitudeProfile(route.track?.alt)
  if (route.ascentM === undefined && route.descentM === undefined && !profile) return null
  return (
    <Block title="Le relief">
      <Stats items={[{ value: route.ascentM !== undefined ? `${route.ascentM} m` : '', label: 'Montée' }, { value: route.descentM !== undefined ? `${route.descentM} m` : '', label: 'Descente' }]} />
      {profile && (
        <div className="flex flex-col gap-1">
          <Curve values={profile.values} color="#1E5A50" minSpan={10} fill />
          <p className="source-note">Altitude de {Math.round(profile.min)} à {Math.round(profile.max)}&nbsp;m</p>
        </div>
      )}
    </Block>
  )
}

/** 8. Votre corps : cœur moyen et maximum avec sa courbe, pas, cadence, énergie. Privé, jamais partagé. */
export function BodyBlock({ route, healthSource }: { route: Route; healthSource?: string }) {
  const hr = hrSummary(route.hr)
  const { cadence } = sheetFigures(route)
  const moves = [
    { value: route.steps ? route.steps.toLocaleString('fr-FR') : '', label: 'Pas' },
    { value: cadence ? `${cadence} pas/min` : '', label: 'Cadence en marche' },
    { value: route.energyKcal ? `${route.energyKcal} kcal` : '', label: 'Énergie' },
  ]
  if (!hr && !moves.some((m) => m.value)) return null
  return (
    <Block title="Votre corps">
      {hr && route.hr && (
        <div className="flex flex-col gap-2">
          <Stats items={[{ value: `${hr.avg} bpm`, label: 'Cœur moyen' }, { value: `${hr.max} bpm`, label: 'Cœur maximum' }]} />
          {route.hr.length > 1 && <Curve values={route.hr} color="#C4423A" minSpan={10} />}
        </div>
      )}
      <Stats items={moves} />
      <p className="source-note">{healthSource ?? 'Apple Watch'} · privé, jamais partagé</p>
    </Block>
  )
}

/** 9. La météo (R-095) : une seule ligne, « 11 °C, ressenti 8 °C · vent 18 km/h · sec ». */
export function WeatherBlock({ line }: { line: string }) {
  return (
    <Block title="La météo">
      <p className="m-0 text-size-large leading-snug">{line}</p>
    </Block>
  )
}
