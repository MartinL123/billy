import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { BackLink } from '../../components/BackLink'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { CheckIcon, ChevronRightIcon } from '../../components/Icons'
import { Sheet } from '../../components/Sheet'
import { Terrain } from '../../components/Terrain'
import { useToast } from '../../components/Toast'
import { stepPhrase } from '../../content/phrases'
import { bossById, EXERCISES, exerciseById, MAX_LEVEL, type Exercise as ExerciseInfo } from '../../content/training'
import { useData } from '../../firebase/store'
import { completeQuest } from '../../firebase/training'
import { activeSkills } from '../../lib/active'
import { QUEST_XP, REST_IDEAS } from '../../lib/quest'
import { currentDifficulty } from '../../lib/session'
import { formatCountdown, secondsLeft } from '../../lib/timer'
import { currentExercise, exercisesForStep, neededTreats, sessionMinutes } from '../../lib/training-plan'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { BonesGained } from '../../components/BoneIcon'
import { BONES } from '../../lib/bones'
import { SkillPill } from '../billy/SkillPill'
import { useQuest } from '../today/useQuest'
import { TerrainScene } from './Illustration'
import { place } from '../../lib/garden'
import { sessionStart } from '../../firebase/journal'
import { dogName } from '../../lib/dogName'

const GENERIC_TIP = 'S’il ne mange plus, il est trop stressé : arrêtez et revenez plus facile la prochaine fois.'

interface WakeLockLike {
  release: () => Promise<void>
}

/** Un petit son de fin, sans fichier : trois bips. Le contexte audio est ouvert au toucher de « Lancer ». */
function beep(audio: AudioContext | null) {
  if (!audio) return
  for (const at of [0, 0.35, 0.7]) {
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, audio.currentTime + at)
    gain.gain.exponentialRampToValueAtTime(0.25, audio.currentTime + at + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + at + 0.25)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(audio.currentTime + at)
    oscillator.stop(audio.currentTime + at + 0.3)
  }
}

/** Minuteur de la séance : l’écran reste allumé, la fin s’affiche et sonne. Pas de vibration (Safari iPhone ne la gère pas). */
function useTimer(minutes: number) {
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [left, setLeft] = useState(0)
  const [finished, setFinished] = useState(false)
  const audio = useRef<AudioContext | null>(null)
  const lock = useRef<WakeLockLike | null>(null)

  const release = () => {
    void lock.current?.release().catch(() => undefined)
    lock.current = null
  }

  useEffect(() => {
    if (endsAt === null) return
    const tick = () => {
      const remaining = secondsLeft(endsAt, Date.now())
      setLeft(remaining)
      if (remaining <= 0) {
        setEndsAt(null)
        setFinished(true)
        beep(audio.current)
        release()
      }
    }
    tick()
    const timer = setInterval(tick, 250)
    return () => clearInterval(timer)
  }, [endsAt])

  useEffect(() => release, [])

  const start = () => {
    setFinished(false)
    setEndsAt(Date.now() + minutes * 60_000)
    try {
      const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      audio.current ??= Context ? new Context() : null
      void audio.current?.resume()
    } catch {
      audio.current = null
    }
    const wake = (navigator as Navigator & { wakeLock?: { request: (type: 'screen') => Promise<WakeLockLike> } }).wakeLock
    void wake
      ?.request('screen')
      .then((sentinel) => {
        lock.current = sentinel
      })
      .catch(() => undefined)
  }
  const stop = () => {
    setEndsAt(null)
    release()
  }
  return { running: endsAt !== null, left, finished, start, stop, dismiss: () => setFinished(false) }
}

/** Journée de repos : une page simple, sans minuteur. Elle compte comme une vraie action. */
function RestDay() {
  const { quest, skips, done } = useQuest()
  const { dog } = useData()
  const today = useToday()
  const back = useBack('/')
  const toast = useToast()
  const finish = () => {
    completeQuest(today, { kind: 'repos' }, skips, QUEST_XP)
    toast(<BonesGained label="Journée de repos notée" amount={BONES.mission + BONES.rest} />, undefined, { bones: true })
    back()
  }
  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label="Aujourd’hui" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+120px)] md:px-page md:pb-10">
        <Terrain scene={<TerrainScene scene="nuit" className="h-[170px] md:h-[270px] [.texte-grand_&]:hidden" />}>
          <p className="eyebrow">Mission du jour</p>
          <h1 className="title-screen">Aujourd’hui, repos</h1>
          <p className="text-[1rem] leading-[1.4] text-body">{quest.afterHardDay ? 'Hier était difficile : aujourd’hui, on souffle.' : 'Un jour sans exercice l’aide à retenir ce qu’il apprend.'}</p>
        </Terrain>
        <div className="flex flex-col gap-4 md:max-w-[620px]">
          <h2 className="title-section">Des idées pour {dogName(dog)}</h2>
          <ul className="card m-0 flex list-none flex-col p-0">
            {REST_IDEAS.map((idea, i) => (
              <li key={idea} className={`px-4 py-3.5 text-[1rem] leading-snug ${i ? 'border-t border-divider' : ''}`}>
                {idea}
              </li>
            ))}
          </ul>
          <p className="text-[0.9412rem] leading-[1.4] text-discret">Aucun exercice aujourd’hui. Le repos compte comme une vraie action.</p>
          <div className="dock">
            <div className="dock-in">
              {done ? (
                <p className="flex min-h-[60px] items-center justify-center gap-2 rounded-full bg-gold-soft text-[1rem] font-bold text-gold-ink">
                  <CheckIcon size={22} strokeWidth={3} />
                  Journée de repos notée
                </p>
              ) : (
                <button type="button" onClick={finish} className="btn btn-main w-full">
                  C’est fait !
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

/**
 * L’écran d’un exercice : celui de la quête du jour, ou celui de l’étape en cours d’une compétence (« S’entraîner »).
 * Le geste, le réglage du jour, un minuteur, puis on le note.
 */
export default function Exercise() {
  const [params] = useSearchParams()
  const today0 = useQuest()
  // On fige d’où l’on vient : la quête peut être marquée faite pendant qu’on est sur l’écran.
  const [fromQuest] = useState(() => params.get('depuis') === 'quete')
  if (fromQuest && today0.quest.kind === 'repos') return <RestDay />
  return <ExerciseScreen fromQuest={fromQuest && Boolean(today0.quest.planned)} />
}

function ExerciseScreen({ fromQuest }: { fromQuest: boolean }) {
  const [params] = useSearchParams()
  const { dog, sessions, bossProgress } = useData()
  const { quest } = useQuest()
  const today = useToday()
  const navigate = useNavigate()
  const back = useBack('/')

  // La compétence : celle de la quête, celle demandée, sinon la première compétence en cours.
  const [skillId] = useState(() => (fromQuest && quest.bossId) || params.get('competence') || activeSkills(dog.activeSkills, dog.traits ?? [], bossProgress)[0] || 'lien')
  const acquired = bossProgress[skillId]?.level ?? 0
  const [exercise, setExercise] = useState<ExerciseInfo>(() => (fromQuest && quest.planned?.exercise) || exerciseById(params.get('exercice') ?? '') || currentExercise(skillId, acquired)?.exercise || EXERCISES[0]!)
  const [picking, setPicking] = useState(false)
  // T-066 : début de séance (sa durée est notée quand le moment est enregistré).
  useEffect(() => sessionStart(skillId), []) // eslint-disable-line react-hooks/exhaustive-deps
  const minutes = sessionMinutes(dog.birthDate, today)
  const timer = useTimer(minutes)

  // Le réglage vient de l’étape en cours ; pour un autre exercice, celui de sa dernière séance.
  const planned = (fromQuest && quest.planned?.exercise.id === exercise.id ? quest.planned : undefined) ?? exercisesForStep(skillId, acquired).find((p) => p.exercise.id === exercise.id)
  const level = planned?.level ?? currentDifficulty(sessions, exercise.id)
  const setting = place(exercise.levels[level - 1] ?? '')
  const easier = level > 1 ? place(exercise.levels[level - 2] ?? '') : undefined
  const skill = exercise.bossIds.includes(skillId) ? skillId : exercise.bossIds[0]!
  const step = Math.min(MAX_LEVEL, (bossProgress[skill]?.level ?? 0) + 1)
  const pill = 'flex min-h-9 items-center rounded-full bg-surface px-3.5 py-1 text-[0.9412rem] font-bold'
  const note = () => navigate(fromQuest ? '/noter?depuis=quete' : `/noter?depuis=exercice&competences=${skill}`)

  const actions = (
    <>
      {timer.running ? (
        <div role="timer" aria-live="off" className="flex min-h-[60px] items-center justify-between gap-6 rounded-full bg-primary pr-1.5 pl-6 text-white">
          <span className="font-display text-[1.7647rem] leading-none font-bold tabular-nums">{formatCountdown(timer.left)}</span>
          <button type="button" onClick={timer.stop} className="min-h-12 rounded-full border-2 border-solid border-white/70 bg-transparent px-5 text-[1rem] font-bold whitespace-nowrap text-white">
            Arrêter
          </button>
        </div>
      ) : (
        <button type="button" onClick={timer.start} className="btn btn-main md:px-8">
          Lancer le minuteur · {minutes}{'\u00a0'}min
        </button>
      )}
      <button type="button" onClick={note} className="btn-text self-center px-4">
        C’est déjà fait
      </button>
    </>
  )

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label={fromQuest ? 'Aujourd’hui' : 'Retour'} onClick={back} />
      </header>

      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+170px)] md:gap-(--gap) md:px-page md:pb-10">
        <Terrain scene={exercise.scene && <TerrainScene scene={exercise.scene} className="h-[180px] md:h-[270px] land:h-[290px] [.texte-grand_&]:hidden" />} action={actions} actionDes="ipad">
          {fromQuest && <p className="eyebrow">Mission du jour</p>}
          <h1 className="title-screen">{exercise.name}</h1>
          <p className="text-[1rem] leading-[1.4] text-body">Étape « {stepPhrase(skill, step)} »</p>
          <div className="flex flex-wrap gap-2">
            <span className={pill}>
              {minutes}{'\u00a0'}min
            </span>
            <span className={pill}>{setting}</span>
          </div>
          <SkillPill bossId={skill} see />
        </Terrain>

        <div className="cols">
          <div className="col">
            <section className="order-1 flex flex-col gap-4 md:order-none">
              <h2 className="title-section">Comment faire</h2>
              <ol className="pas m-0 list-none p-0">
                {exercise.steps.map((text, i) => (
                  <li key={text} className="bloc-entre relative flex min-h-16 items-start gap-3.5 pb-4 last:min-h-0 last:pb-0" style={{ '--n': Math.min(i, 8) } as CSSProperties}>
                    {/* Rond de 34 px, centré sur la première ligne : le texte a un interligne de 28 px. */}
                    <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-terrain text-[1rem] leading-none font-bold text-encre">{i + 1}</span>
                    <span className="pt-[3px] text-[1rem] leading-7">{place(text)}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <div className="col">
            <section className="card flex flex-col gap-1.5 p-[18px]">
              <h2 className="title-card">Ce qu’il faut</h2>
              <p className="text-[1rem] leading-[1.4] text-body">
                {neededTreats(dog.treats)}
                {exercise.needs ? `. ${exercise.needs}` : ''}.
              </p>
            </section>

            {/* Gelé (T-072) : « Un spot calme pour ça » lisait les spots de la meute et menait à la meute. */}

            <section className="order-2 flex flex-col gap-2 rounded-card bg-gold-soft p-[18px] md:order-none">
              <h2 className="title-card">Bon à savoir</h2>
              {exercise.caution && <p className="text-[1rem] leading-[1.4] font-semibold">{exercise.caution}</p>}
              <p className="text-[1rem] leading-[1.4]">{place(GENERIC_TIP)}</p>
              {easier && <p className="text-[1rem] leading-[1.4]">Trop difficile aujourd’hui{'\u00a0'}? Revenez à « {easier} ». L’étape, elle, ne recule pas.</p>}
              {!exercise.verified && <p className="text-[0.9412rem]">Exercice à vérifier avec votre éducateur.</p>}
            </section>

            {!fromQuest && (
              <button type="button" onClick={() => setPicking(true)} className="card-link order-2 w-full md:order-none">
                <span className="flex-1 text-[1rem] font-bold">Choisir un autre exercice</span>
                <ChevronRightIcon size={20} className="shrink-0 text-muted" />
              </button>
            )}

            <p className="order-2 flex min-h-11 flex-wrap items-center gap-x-1 text-[0.9412rem] text-discret md:order-none">
              Source :{' '}
              {exercise.source.url ? (
                <a href={exercise.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline">
                  {exercise.source.name}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                  </svg>
                  <span className="sr-only">(nouvel onglet)</span>
                </a>
              ) : (
                exercise.source.name
              )}
            </p>
          </div>
        </div>
      </main>

      <div className="dock md:hidden">
        <div className="dock-in">{actions}</div>
      </div>

      {timer.finished && (
        <Sheet label="Temps écoulé" onClose={timer.dismiss}>
          <h2 className="title-section mt-1">C’est fini, bravo !</h2>
          <p className="text-[1rem] leading-snug">Les {minutes} minutes sont passées. On s’arrête sur une réussite.</p>
          <button type="button" onClick={note} className="btn btn-main">
            C’est fait, je le note
          </button>
          <button type="button" onClick={timer.dismiss} className="btn btn-tertiary">
            Rester sur l’exercice
          </button>
        </Sheet>
      )}

      {picking && (
        <Sheet label="Choisir un exercice" onClose={() => setPicking(false)}>
          <h2 className="title-section my-1">Choisir un exercice</h2>
          <div className="flex flex-col gap-2">
            {EXERCISES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === exercise.id}
                onClick={() => {
                  setExercise(item)
                  setPicking(false)
                }}
                className={`flex min-h-16 items-center gap-3 rounded-field border-2 border-solid px-4 py-2 text-left ${item.id === exercise.id ? 'border-primary bg-primary text-white' : 'border-border bg-surface text-text'}`}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="title-card">{item.name}</span>
                  <span className={`text-[0.8824rem] ${item.id === exercise.id ? 'text-white/85' : 'text-muted'}`}>{item.bossIds.map((id) => bossById(id)?.short).join(' · ')}</span>
                </span>
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
