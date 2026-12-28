import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { DangerButton } from '../../components/Buttons'
import { BackLink } from '../../components/BackLink'
import { Link, useParams } from 'react-router-dom'
import { CheckIcon } from '../../components/Icons'
import { Pending } from '../../components/Pending'
import { Sheet } from '../../components/Sheet'
import { mondeOf, Terrain } from '../../components/Terrain'
import { useToast } from '../../components/Toast'
import { goalTitle, inkOn, SKILLS, stepPhrase, territoryOf } from '../../content/phrases'
import { MAX_LEVEL } from '../../content/training'
import { useData } from '../../firebase/store'
import { setStepChecked } from '../../firebase/training'
import { EMPTY_PROGRESS, remaining } from '../../lib/bossProgress'
import { formatLong } from '../../lib/dates'
import { currentExercise, sessionMinutes } from '../../lib/training-plan'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { DogPhoto } from '../shop/DogPhoto'
import { TerrainScene } from '../training/Illustration'
import { place } from '../../lib/garden'
import { useReadOnly } from '../../firebase/viewer'

type Point = readonly [x: number, y: number]
/** La piste des cinq étapes : debout sur téléphone (en px, 122 px par étape), couchée à partir de l’iPad (étirée). */
const STEP_H = 122
const TALL: Point[] = [44, 96, 52, 100, 56].map((x, i) => [x, 44 + i * STEP_H])
const WIDE: Point[] = [96, 52, 96, 52, 96].map((y, i) => [100 + i * 200, y])
const curve = (points: Point[], tall: boolean) =>
  points.map(([x, y], i) => {
    if (i === 0) return `M${x} ${y}`
    const [px, py] = points[i - 1]!
    return tall ? `C${px} ${py + STEP_H / 2} ${x} ${y - STEP_H / 2} ${x} ${y}` : `C${px + 100} ${py} ${x - 100} ${y} ${x} ${y}`
  })

/** Le trait de la piste : plein jusqu’à l’étape acquise, en pointillés ensuite. */
function Path({ points, tall, level, viewBox, className }: { points: Point[]; tall: boolean; level: number; viewBox: string; className: string }) {
  const parts = curve(points, tall)
  const stroke = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', vectorEffect: 'non-scaling-stroke' } as const
  return (
    <svg viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true" className={`absolute text-encre [.texte-tres-grand_&]:hidden ${className}`}>
      <path d={parts.join(' ')} {...stroke} strokeWidth="6" strokeDasharray="0.1 15" />
      {level > 1 && <path d={parts.slice(0, level).join(' ')} {...stroke} strokeWidth="12" />}
    </svg>
  )
}

function Trophy({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4" />
    </svg>
  )
}

/** Une étape posée sur la piste : toute la ligne se touche. */
function Step({ index, circle, label, onOpen, children }: { index: number; circle: ReactNode; label: string; onOpen: () => void; children: ReactNode }) {
  return (
    <li className="bloc-entre relative" style={{ '--n': index } as CSSProperties}>
      <button
        type="button"
        aria-label={label}
        onClick={onOpen}
        style={{ '--x': `${TALL[index]![0] - 36}px`, '--y': `${WIDE[index]![1] - 36}px` } as CSSProperties}
        className="flex min-h-[122px] w-full items-start gap-4 border-0 bg-transparent p-0 pt-2 text-left text-text md:flex-col md:items-center md:gap-3 md:px-2 md:pt-(--y) md:text-center"
      >
        <span className="flex w-[148px] shrink-0 pl-(--x) md:w-auto md:pl-0 [.texte-tres-grand_&]:w-auto [.texte-tres-grand_&]:pl-0">
          <span className="flex size-[72px] items-center justify-center">{circle}</span>
        </span>
        <span className="flex min-h-[72px] min-w-0 flex-1 flex-col justify-center gap-0.5 md:min-h-0 md:items-center">{children}</span>
      </button>
    </li>
  )
}

export default function Skill() {
  const { id } = useParams()
  const back = useBack('/apprendre')
  return <SkillPath id={id ?? ''} onBack={back} />
}

/**
 * Le chemin d’une compétence, sur la couleur de sa zone : une piste, le chien posé sur l’étape en cours, un trophée au bout.
 * Aucun numéro.
 * `overlay` : ouvert par-dessus un autre écran (pastille « Pour : … ») pour voir où il en est, sans quitter la saisie.
 */
export function SkillPath({ id, onBack, overlay = false }: { id: string; onBack: () => void; overlay?: boolean }) {
  // Visiteur (T-048) : il suit le chemin, sans lancer de séance.
  const readOnly = useReadOnly()
  const { dog, bossProgress, xpLog } = useData()
  const today = useToday()
  const toast = useToast()
  const back = onBack
  const [opened, setOpened] = useState<number | null>(null)

  // Les dernières étapes sont plus bas que l’écran : on arrive sur celle en cours. À partir de l’iPad, tout tient.
  const level = bossProgress[id]?.level ?? 0
  useEffect(() => {
    if (level < 3 || window.matchMedia('(min-width: 768px)').matches) return
    document.getElementById('etape-en-cours')?.scrollIntoView({ block: 'center' })
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  const skill = SKILLS.find((s) => s.id === id)
  if (!skill) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-page flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-[1rem] text-muted">Cette compétence n’existe pas.</p>
        <button type="button" onClick={back} className="btn btn-main">
          Retour
        </button>
      </main>
    )
  }

  const territory = territoryOf(skill.id)
  const stored = bossProgress[skill.id]
  const progress = stored ?? EMPTY_PROGRESS
  const mastered = progress.level >= MAX_LEVEL
  const current = progress.level + 1
  const left = remaining(progress)
  const minutes = sessionMinutes(dog.birthDate, today)
  // Une étape cochée au questionnaire ou avec « sait déjà faire ça » n’a pas de date.
  const whenOf = (step: number) => {
    const date = progress.preApp?.includes(step) ? undefined : xpLog.find((e) => e.id === `palier-${skill.id}-${step}`)?.date
    return date ? formatLong(date).replace(/ \d{4}$/, '') : 'Il savait déjà le faire'
  }

  // Cocher ou décocher : une correction volontaire, qui recalcule le niveau. « Annuler » remet l’état d’avant.
  const setChecked = (step: number, checked: boolean) => {
    setOpened(null)
    const { changed, undo } = setStepChecked(skill.id, stored, step, checked)
    if (changed.length === 0) return
    const many = changed.length > 1
    toast(`${checked ? (many ? `${changed.length} étapes cochées` : 'Étape cochée') : many ? `${changed.length} étapes décochées` : 'Étape décochée'}`, { label: 'Annuler', run: undo })
  }

  const exercise = currentExercise(skill.id, progress.level)?.exercise
  const actions = !overlay && !readOnly && (
    <>
      <Link to={`/exercice?competence=${skill.id}`} className="btn btn-main md:px-8">
        S’entraîner · {minutes}{'\u00a0'}min
      </Link>
      <Link to={`/noter?depuis=competence&competences=${skill.id}`} className="btn-text min-h-11 self-center px-4">
        Déjà fait aujourd’hui{'\u00a0'}? Le noter
      </Link>
    </>
  )

  return (
    <div data-terrain={mondeOf(territory)} className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label={overlay ? 'Retour' : 'Apprendre'} onClick={back} />
      </header>
      <main className={`flex flex-col gap-6 px-5 pt-1 md:px-page md:pb-10 ${overlay ? 'max-md:pb-[calc(env(safe-area-inset-bottom)+40px)]' : 'max-md:pb-[calc(env(safe-area-inset-bottom)+170px)]'}`}>
        <Terrain
          scene={exercise?.scene && <TerrainScene scene={exercise.scene} className="h-[270px] land:h-[290px] [.texte-grand_&]:hidden" />}
          sceneDes="ipad"
          action={actions}
          actionDes="ipad"
        >
          <p className="eyebrow">{skill.name}</p>
          <h1 className="title-screen">{goalTitle(skill.id)}</h1>
          <p className="text-[1rem] leading-[1.4] text-body">Touchez une étape pour la cocher ou la décocher.</p>
        </Terrain>
        <Pending show={Boolean(stored?.pending)} />

        <div className="relative">
          <Path points={TALL} tall level={progress.level} viewBox={`0 0 148 ${STEP_H * MAX_LEVEL}`} className="top-0 left-0 h-[610px] w-[148px] md:hidden" />
          <Path points={WIDE} tall={false} level={progress.level} viewBox="0 0 1000 150" className="top-0 left-0 hidden h-[150px] w-full md:block" />
          <ol className="relative m-0 list-none p-0 md:grid md:grid-cols-5 [.texte-tres-grand_&]:grid-cols-1!">
            {[1, 2, 3, 4, 5].map((step) => {
              const acquired = step <= progress.level
              const now = step === current
              const phrase = stepPhrase(skill.id, step)
              return (
                <Step
                  key={step}
                  index={step - 1}
                  label={now ? `En ce moment : ${phrase}. Toucher pour la cocher` : `${phrase}. ${acquired ? 'Cochée' : 'Pas encore cochée'}`}
                  onOpen={() => setOpened(step)}
                  circle={
                    now ? (
                      <span className="flex rounded-full border-4 border-solid border-action bg-surface">
                        <DogPhoto size={64} />
                      </span>
                    ) : acquired ? (
                      <span className="flex size-16 items-center justify-center rounded-full bg-encre text-white">{step === MAX_LEVEL ? <Trophy /> : <CheckIcon size={28} strokeWidth={3} />}</span>
                    ) : (
                      <span className="flex size-16 items-center justify-center rounded-full border-4 border-solid border-encre bg-surface text-encre">{step === MAX_LEVEL && <Trophy />}</span>
                    )
                  }
                >
                  {now && (
                    <span id="etape-en-cours" className="text-[0.8235rem] font-bold text-milestone-dark">
                      En ce moment
                    </span>
                  )}
                  <span className="text-[1rem] leading-[1.3] font-bold">{phrase}</span>
                  {acquired && <span className="text-[0.9412rem] text-discret">{whenOf(step)}</span>}
                  {now && (
                    <span className="mt-1 flex items-center gap-[5px] text-[0.9412rem] text-discret">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className={`size-3 rounded-full border-2 border-solid border-encre ${i < left.done ? 'bg-encre' : 'bg-surface'}`} />
                      ))}
                      <span className="ml-0.5">{left.done === 0 ? '3 jours à réussir' : `encore ${left.needed - left.done} fois`}</span>
                    </span>
                  )}
                </Step>
              )
            })}
          </ol>
        </div>

        {mastered && <p className="rounded-card bg-gold-soft px-4 py-3 text-[1rem] leading-snug font-semibold text-gold-ink">À entretenir : elle revient de temps en temps dans la mission du jour.</p>}
      </main>

      {actions && (
        <div className="dock md:hidden">
          <div className="dock-in">{actions}</div>
        </div>
      )}

      {opened !== null &&
        (opened <= progress.level ? (
          <Sheet label="Étape cochée" onClose={() => setOpened(null)}>
            <p className="surtitre" style={{ color: inkOn(territory) }}>
              {skill.name} · {whenOf(opened) === 'Il savait déjà le faire' ? place('il savait déjà le faire') : `acquise le ${whenOf(opened)}`}
            </p>
            <h2 className="title-section">{stepPhrase(skill.id, opened)}</h2>
            <p className="text-[1rem] leading-snug">{place('Il ne le fait plus vraiment, ou c’était une erreur ? Décochez l’étape : elle redevient l’étape en cours. Le niveau sera recalculé.')}</p>
            {opened < progress.level && <p className="rounded-field bg-[#FFF8E6] px-3.5 py-2.5 text-[0.8824rem] leading-snug text-gold-dark">Les étapes plus difficiles déjà cochées seront décochées aussi.</p>}
            <DangerButton icon="none" onClick={() => setChecked(opened, false)} className="mt-1">
              Décocher cette étape
            </DangerButton>
            <button type="button" onClick={() => setOpened(null)} className="btn btn-primary">
              Garder cochée
            </button>
          </Sheet>
        ) : (
          <Sheet label="Étape pas encore cochée" onClose={() => setOpened(null)}>
            <p className="surtitre" style={{ color: inkOn(territory) }}>
              {skill.name}
            </p>
            <h2 className="title-section">{stepPhrase(skill.id, opened)}</h2>
            <p className="text-[1rem] leading-snug">
              {dog.name} sait déjà faire ça ? Cochez l’étape : elle sera notée « {place('Il savait déjà le faire')} ».{opened > current ? ' Les étapes plus faciles seront cochées aussi.' : ''}
            </p>
            <button type="button" onClick={() => setChecked(opened, true)} className="btn btn-primary mt-1">
              Cocher cette étape
            </button>
            <button type="button" onClick={() => setOpened(null)} className="btn btn-tertiary">
              Annuler
            </button>
          </Sheet>
        ))}
    </div>
  )
}
