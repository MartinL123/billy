import { useEffect, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { CheckIcon, ChevronRightIcon, StarIcon } from '../../components/Icons'
import { BigTitle, Terrain } from '../../components/Terrain'
import { GAMES } from '../../content/games'
import { stepShort } from '../../content/phrases'
import { bossById, MAX_LEVEL } from '../../content/training'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { progressFeed } from '../../lib/billyPage'
import { ofDog } from '../../lib/dogName'
import { place } from '../../lib/garden'
import { dayText } from '../../lib/home'
import { acquiredSteps, lastStepDate, pathSteps } from '../../lib/learnPath'
import type { Monde } from '../../lib/shell'
import { useToday } from '../../lib/useToday'
import { useQuest } from '../today/useQuest'
import { DogPhoto } from '../shop/DogPhoto'

/** Une couleur par piste, dans l’ordre : jamais deux pareilles côte à côte. */
const COLORS: Monde[] = ['ciel', 'menthe', 'peche']

/** Les pistes ne se tracent qu’une fois depuis l’ouverture de l’app. */
let drawn = false

interface Track {
  id: string
  name: string
  level: number
  monde: Monde
  /** L’étape en cours, en mots : « Revient dans un parc calme ». */
  step: string
}

/** Une piste du chemin : ses cinq étapes de bas en haut, et le chien sur celle en cours. Elle ouvre la compétence. */
function TrackColumn({ track, flip, fresh }: { track: Track; flip: boolean; fresh: boolean }) {
  const steps = pathSteps(track.level, flip)
  const got = track.level ? `${track.level} étape${track.level > 1 ? 's' : ''} acquise${track.level > 1 ? 's' : ''} sur ce chemin` : 'première étape en cours'
  return (
    <Link to={`/competence/${track.id}`} state={{ retour: 'Apprendre' }} data-terrain={track.monde} aria-label={`${track.name}\u00a0: ${got}`} className="tap flex min-w-0 flex-1 flex-col text-encre no-underline">
      <span className="flex min-h-12 items-center justify-center px-1 text-center font-display text-[clamp(0.9412rem,4.6vw,1.1765rem)] [.texte-tres-grand_&]:text-[min(0.9412rem,5.6vw)] leading-tight font-bold">{track.name}</span>
      <span aria-hidden="true" className="relative mt-9 mb-8 block h-[280px] md:h-[380px] land:h-[clamp(300px,46dvh,460px)]">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full overflow-visible ${fresh ? 'chemin-trace' : ''}`}>
          {steps.map(({ line }, i) => line && <path key={i} d={line.d} fill="none" stroke="currentColor" strokeWidth={line.done ? 7 : 3.5} strokeLinecap="round" strokeDasharray={line.done ? undefined : '0.1 9'} vectorEffect="non-scaling-stroke" />)}
        </svg>
        {steps.map(({ x, y, state }, i) => (
          <span key={i} className="absolute -translate-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
            <span className={`flex items-center justify-center rounded-full ${fresh ? 'bloc-entre' : ''} ${state === 'ici' ? 'border-4 border-solid border-action bg-surface' : state === 'acquise' ? 'size-5 bg-encre text-white' : state === 'but' ? 'size-[30px] border-[2.5px] border-solid border-encre bg-terrain' : 'size-5 border-[2.5px] border-solid border-encre bg-surface'}`} style={{ '--n': i * 2 } as CSSProperties}>
              {state === 'ici' && <DogPhoto size={40} />}
              {state === 'acquise' && <CheckIcon size={13} strokeWidth={3} />}
              {state === 'but' && <StarIcon size={16} />}
            </span>
          </span>
        ))}
      </span>
    </Link>
  )
}

/** « En ce moment » : l’étape en cours de chaque compétence, à la couleur de sa piste. */
function NowList({ tracks }: { tracks: Track[] }) {
  return (
    <section aria-label="En ce moment" className="card flex flex-col px-[18px] py-0.5 [&>*+*]:border-t [&>*+*]:border-solid [&>*+*]:border-divider">
      {tracks.map((track) => (
        <Link key={track.id} to={`/competence/${track.id}`} state={{ retour: 'Apprendre' }} data-terrain={track.monde} className="tap flex min-h-[76px] items-stretch gap-3.5 border-x-0 border-b-0 py-3 text-text no-underline">
          <span aria-hidden="true" className="w-[5px] shrink-0 rounded-full bg-encre" />
          <span className="flex min-w-0 flex-1 flex-col justify-center gap-0.5">
            <span className="text-size-regular leading-tight font-bold text-encre">{track.name}</span>
            <span className="text-size-large leading-[1.25] font-bold [overflow-wrap:anywhere]">{track.step}</span>
          </span>
          <ChevronRightIcon size={20} className="shrink-0 self-center text-discret" />
        </Link>
      ))}
    </section>
  )
}

/**
 * Apprendre (T-136, maquette E-Billy révisée le 28 décembre 2026) : le chemin de ses compétences en cours, puis l’étape
 * du moment de chacune. La mission n’y est plus : elle se fait dans Aujourd’hui, seule page avec « Commencer ».
 */
export default function Learn() {
  const { dog, bossProgress, entries, xpLog } = useData()
  const readOnly = useReadOnly()
  const today = useToday()
  const { active } = useQuest()
  const [fresh] = useState(() => !drawn)
  useEffect(() => {
    drawn = true
  }, [])

  const tracks = active.map((id, i): Track => {
    const level = bossProgress[id]?.level ?? 0
    return { id, name: bossById(id)?.short ?? '', level, monde: COLORS[i % COLORS.length]!, step: level >= MAX_LEVEL ? 'Tout est acquis' : stepShort(id, level + 1) }
  })
  const count = acquiredSteps(bossProgress)
  const last = lastStepDate(progressFeed(entries, xpLog, bossProgress))

  return (
    <div className="flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page">
      <div className="relative flex flex-col gap-4 md:gap-(--gap) land:grid land:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] land:grid-rows-[auto_1fr] land:gap-y-6 [.texte-tres-grand_&]:flex">
        <header className="relative flex flex-col gap-3.5 md:flex-row md:items-end md:justify-between md:gap-6 land:static land:flex-col land:items-start land:justify-start land:gap-5 [.texte-tres-grand_&]:flex-col [.texte-tres-grand_&]:items-stretch">
          {/* La couleur descend derrière le haut de la carte ; sur grand écran, derrière les deux colonnes. */}
          <Terrain className="terrain-derriere" />
          <BigTitle mot={ofDog(dog).replace(/^(de |d’)/, '')}>{`Le chemin ${ofDog(dog)}`}</BigTitle>
          <p className="flex shrink-0 items-center gap-3.5 [.texte-tres-grand_&]:flex-wrap [.texte-tres-grand_&]:gap-y-1">
            {count > 0 ? (
              <>
                <span className="font-display text-[4.2353rem] leading-[0.9] font-bold tracking-[-0.04em] tabular-nums md:text-[4.9412rem] land:text-[5.4rem]">{count}</span>
                <span className="text-size-lead leading-tight font-bold">
                  étape{count > 1 ? 's' : ''} acquise{count > 1 ? 's' : ''}
                  {last && <span className="mt-0.5 block text-size-medium font-medium text-encre">La dernière, le {dayText(last, today)}</span>}
                </span>
              </>
            ) : (
              <span className="text-size-lead leading-snug text-body">Sa première étape l’attend.</span>
            )}
          </p>
        </header>
        <section aria-label={`Le chemin ${ofDog(dog)}`} className="card relative flex px-1 pt-2 pb-3 land:col-start-2 land:row-span-2 land:row-start-1">
          {tracks.map((track, i) => (
            <TrackColumn key={track.id} track={track} flip={i % 2 === 1} fresh={fresh} />
          ))}
        </section>
        <div className="relative flex flex-col gap-4 land:col-start-1">
          <h2 className="title-section mt-1 land:sr-only">En ce moment</h2>
          <NowList tracks={tracks} />
          {/* T-147 : jouer, à côté du chemin. Le même gabarit que les lignes au-dessus. */}
          <Link to="/jeux" state={{ retour: 'Apprendre' }} data-terrain="miel" className="card tap flex min-h-[76px] items-center gap-3.5 px-[18px] py-3 text-text no-underline">
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-size-large leading-[1.25] font-bold">Des idées de jeux</span>
              <span className="text-size-medium leading-[1.35] text-discret">{GAMES.length} jeux faciles, à la maison ou dehors</span>
            </span>
            <ChevronRightIcon size={20} className="shrink-0 text-discret" />
          </Link>
        </div>
      </div>

      {/* Deux boutons du même gabarit : le principal change ce qu’il apprend, le secondaire montre. */}
      <div className={`grid gap-2.5 ${readOnly ? 'md:max-w-[420px]' : 'md:grid-cols-2 md:gap-4'}`}>
        {!readOnly && (
          <Link to="/en-cours" className="btn btn-primary min-h-14 md:order-1">
            {place('Changer ce qu’il apprend')}
          </Link>
        )}
        <Link to="/billy/progres" className="btn btn-secondary min-h-14 text-primary-dark">
          {place('Ce qu’il sait déjà faire')}
        </Link>
      </div>
    </div>
  )
}
