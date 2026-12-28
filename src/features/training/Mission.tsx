import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { CloseIcon } from '../../components/Icons'
import { Sheet } from '../../components/Sheet'
import { Dots } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { bravoLine } from '../../lib/bravo'
import { EMPTY_PROGRESS, remaining } from '../../lib/bossProgress'
import { FeelingPicker } from '../../components/FeelingPicker'
import type { Feeling } from '../../lib/moment'
import { dogName } from '../../lib/dogName'
import { missionSteps } from '../../lib/missionSteps'
import { neededTreats } from '../../lib/training-plan'
import { useQuest } from '../today/useQuest'
import { missionTitle } from '../../content/phrases'
import { Bravo } from './Bravo'
import { TerrainScene } from './Illustration'
import { TimerRing } from './TimerRing'
import { place } from '../../lib/garden'
import { sessionStart } from '../../firebase/journal'

/** Petite pause à 0 s avant l’étape suivante (R-067) : le changement ne surprend pas. */
const END_PAUSE_MS = 1500

/** Minuteur d’une étape : il part tout seul et appelle `onEnd` à la fin, après une courte pause. */
function useCountdown(seconds: number | undefined, onEnd: () => void) {
  const [left, setLeft] = useState(seconds ?? 0)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!seconds) return
    const endsAt = Date.now() + seconds * 1000
    setLeft(seconds)
    let pause: ReturnType<typeof setTimeout> | undefined
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(remaining)
      if (remaining === 0) {
        clearInterval(timer)
        pause = setTimeout(() => end.current(), END_PAUSE_MS)
      }
    }, 250)
    return () => {
      clearInterval(timer)
      clearTimeout(pause)
    }
  }, [seconds])
  return left
}

/** La mission du jour, pas à pas (maquettes E-Mission, E-MissionFin et E-MissionBravo). Plein écran, sur le terrain ciel, à une main. */
export default function Mission() {
  const { dog, bossProgress } = useData()
  const navigate = useNavigate()
  const { quest, mission, minutes } = useQuest()
  // T-066 : début de séance (sa durée est notée quand le moment est enregistré).
  useEffect(() => sessionStart(quest.bossId), []) // eslint-disable-line react-hooks/exhaustive-deps
  const exercise = quest.planned?.exercise
  const steps = missionSteps(exercise?.steps ?? [mission.detail], minutes)
  const [index, setIndex] = useState(0)
  const [more, setMore] = useState(false)
  const finished = index >= steps.length
  const step = steps[Math.min(index, steps.length - 1)]!
  const left = useCountdown(finished ? undefined : step.seconds, () => setIndex((i) => i + 1))
  // VoiceOver (R-067) : la nouvelle étape est annoncée, sans couper ce qui est en cours de lecture.
  const [announce, setAnnounce] = useState('')
  const announced = useRef(index)
  useEffect(() => {
    if (announced.current === index) return
    announced.current = index
    setAnnounce(finished ? 'Mission finie. Comment c’était\u00a0?' : `Étape ${index + 1} sur ${steps.length}\u00a0: ${step.title}`)
  }, [index]) // eslint-disable-line react-hooks/exhaustive-deps
  const reminder = exercise ? missionTitle(exercise) : mission.title
  const needs = [neededTreats(dog.treats).replace(/^Ses friandises préférées/, 'friandises'), exercise?.needs].filter(Boolean).join(', ').toLocaleLowerCase('fr')

  // « Comment c’était ? » : le ressenti part avec la mission notée.
  const [feeling, setFeeling] = useState<Feeling>()
  const finish = () => navigate(`/noter?depuis=quete&ressenti=${feeling}&auto=1`, { replace: true })
  const goal = quest.bossId ? remaining(bossProgress[quest.bossId] ?? EMPTY_PROGRESS) : undefined
  // T-101 : ouverte pendant une balade (« Vous êtes au square… ») : fermer ramène à « Balade en cours », qui continue.
  const [params] = useSearchParams()
  const close = () => navigate(params.get('balade') ? '/balade-en-cours' : '/', { replace: true })

  const said = (
    <p aria-live="polite" className="sr-only">
      {announce}
    </p>
  )

  if (finished)
    return (
      <Bravo line={bravoLine(goal, feeling, dogName(dog))} onClose={close}>
        {said}
        <h2 className="title-section">Comment c’était{'\u00a0'}?</h2>
        <FeelingPicker value={feeling} onChange={setFeeling} />
        <p className="text-[0.9412rem] leading-[1.4] text-discret">« Difficile » n’efface rien : la prochaine sera plus facile.</p>
        <button type="button" disabled={!feeling} onClick={finish} className="btn btn-main">
          Terminer
        </button>
        <Link to={`/noter?depuis=quete${feeling ? `&ressenti=${feeling}` : ''}`} replace className="btn-text min-h-11 self-center px-4">
          Ajouter une photo ou un mot
        </Link>
      </Bravo>
    )

  return (
    <div className="flex min-h-dvh flex-col bg-terrain">
      <div className="mx-auto flex w-full max-w-page flex-1 flex-col px-5 pt-[calc(env(safe-area-inset-top)+10px)] pb-[calc(env(safe-area-inset-bottom)+16px)] md:max-w-[calc(var(--page)+2*var(--gutter))] md:px-page md:pt-[calc(env(safe-area-inset-top)+24px)] md:pb-10">
        <header className="flex items-center gap-3">
          <button type="button" onClick={close} aria-label="Fermer la mission" className="flex size-12 shrink-0 items-center justify-center rounded-full border-0 bg-surface text-text">
            <CloseIcon size={22} />
          </button>
          <span className="max-w-[420px] flex-1">
            <Dots total={steps.length} filled={index + 1} />
          </span>
          <span className="shrink-0 text-[0.9412rem] font-bold">{`${index + 1} sur ${steps.length}`}</span>
        </header>
        {said}

        <main className="flex flex-1 flex-col pt-6 md:justify-center">
          <div key={index} className="terrain-scene flex-1 animate-fade md:flex-none">
            <div className="terrain-texte">
              <p className="eyebrow">{reminder}</p>
              <h1 className="title-screen">{step.title}</h1>
              {step.help && <p className="text-[1rem] leading-[1.4] text-body">{step.help}</p>}
            </div>
            <div className="terrain-dessin">
              {step.seconds ? (
                <TimerRing left={left} total={step.seconds} />
              ) : (
                exercise?.scene && <TerrainScene scene={exercise.scene} className="h-[min(210px,26dvh)] md:h-[min(330px,36dvh)] [@media(max-height:34em)]:hidden" />
              )}
            </div>
            <div className="terrain-action flex-1 md:flex-none">
              {!step.seconds && needs && <p className="w-full rounded-card bg-surface px-[18px] py-3.5 text-[1rem] leading-[1.4]">Il vous faut : {needs}.</p>}
              {/* R-088 : la même mention que l’écran de l’exercice (le choix des exercices ne change pas). */}
              {exercise && !exercise.verified && <p className="w-full text-[0.9412rem]">Exercice à vérifier avec votre éducateur.</p>}
              <button type="button" onClick={() => setIndex(index + 1)} className="btn btn-main mt-auto md:mt-0 md:min-w-44">
                {step.seconds ? 'C’est fini' : 'Suivant'}
              </button>
              {index === steps.length - 1 && exercise && (
                <button type="button" onClick={() => setMore(true)} className="btn-text self-center px-4">
                  En savoir plus
                </button>
              )}
            </div>
          </div>
        </main>
      </div>

      {more && exercise && (
        <Sheet label="En savoir plus" onClose={() => setMore(false)}>
          <h2 className="title-section mt-1">Bon à savoir</h2>
          {exercise.caution && <p className="text-[1rem] leading-snug font-semibold">{exercise.caution}</p>}
          <p className="text-[1rem] leading-snug">{place('S’il ne mange plus, il est trop stressé : arrêtez et revenez plus facile la prochaine fois.')}</p>
          {!exercise.verified && <p className="text-[0.8824rem] text-gold-dark">Exercice à vérifier avec votre éducateur.</p>}
          <p className="text-[0.8824rem] text-muted">
            Source :{' '}
            {exercise.source.url ? (
              <a href={exercise.source.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                {exercise.source.name}
                <span className="sr-only">(nouvel onglet)</span>
              </a>
            ) : (
              exercise.source.name
            )}
          </p>
          <button type="button" onClick={() => setMore(false)} className="btn btn-tertiary">
            Fermer
          </button>
        </Sheet>
      )}
    </div>
  )
}
