import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckIcon, HeartIcon, PlusIcon, StarIcon, TargetIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { BigTitle, Stops, Terrain, type Stop } from '../../components/Terrain'
import { APP_NAME } from '../../appName'
import { goalPurpose, missionTitle } from '../../content/phrases'
import { DEMO, WALK_MAP } from '../../features'
import { completeQuest, skipQuest } from '../../firebase/training'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { formatDayHeading, formatShort, parseISO } from '../../lib/dates'
import { dogName, ofDog } from '../../lib/dogName'
import { careOfDay, isFresh, plannedShort } from '../../lib/home'
import { canCheck } from '../../lib/healthScreen'
import { essentialsDone } from '../../lib/questionnaire'
import { minutesLabel } from '../../lib/journalTab'
import { QUEST_XP } from '../../lib/quest'
import { useToday } from '../../lib/useToday'
import { dayBudget, minutesOfDay, walkDayPlan, walksOfDay } from '../../lib/walkDay'
import { sortieName, timeToMinutes, walkTimes, type WalkSlot } from '../../lib/walks'
import { weighingDue } from '../../lib/weighing'
import { isNative } from '../../native'
import { isStandalone } from '../account/Install'
import { AutoWalkCard, AutoWalkPrompt } from '../autowalk/AutoWalk'
import { useCurrentWalk } from '../balades/useCurrentWalk'
import { useToggleDone } from '../calendar/EventRows'
import { DetectedBanner } from '../detected/DetectedOutings'
import { DogPhoto } from '../shop/DogPhoto'
import { TestConsentCard } from '../testers/TestConsent'
import { TerrainScene } from '../training/Illustration'
import { NoteSheet, type ToNote } from './NoteSheet'
import { OutingsCard } from './Outings'
import { useQuest } from './useQuest'

const sceneClass = 'h-[min(210px,25dvh)] md:h-[300px] land:h-[330px] [@media(max-height:640px)]:hidden [.texte-grand_&]:hidden'

/** L’en-tête de la journée : de qui, quel jour, et sa photo sur iPhone (ensuite, elle est dans le menu de gauche). */
function DayHead() {
  const { dog } = useData()
  return (
    <header className="mb-5 flex items-center gap-3">
      <div className="min-w-0 flex-1 leading-[1.35]">
        <h1 className="text-size-large font-bold [overflow-wrap:anywhere]">La journée {ofDog(dog)}</h1>
        <p className="text-size-medium text-body">{formatDayHeading(useToday())}</p>
      </div>
      <Link to="/profil" aria-label={`Le profil ${ofDog(dog)}`} className="tap flex rounded-full border-3 border-solid border-surface no-underline md:hidden">
        <DogPhoto size={50} />
      </Link>
    </header>
  )
}

/** Le haut de l’écran, toujours la mission : à faire, faite, ou un jour de repos. Jamais remplacée par autre chose. */
function MissionTop({ allDone }: { allDone: boolean }) {
  const { dog } = useData()
  const today = useToday()
  const { quest, mission, minutes, done, skips, canSkip, first } = useQuest()
  const name = dogName(dog, 'debut')
  const head = <DayHead />

  if (done)
    return (
      <section aria-label="Sa mission">
        <Terrain scene={<TerrainScene scene="flair" className={sceneClass} />}>
          {head}
          <BigTitle as="h2" mot={allDone ? undefined : 'faite'}>{allDone ? 'C’est tout pour aujourd’hui' : 'Sa mission est faite'}</BigTitle>
          <p className="text-size-large leading-[1.4] text-body">{allDone ? `${name} a eu sa mission et ses trois sorties. Belle soirée à tous les deux.` : 'Bravo à tous les deux. Il reste ses sorties, à votre rythme.'}</p>
        </Terrain>
      </section>
    )

  if (quest.kind === 'repos' || !quest.planned) {
    const rest = () => completeQuest(today, { kind: 'repos' }, skips, QUEST_XP)
    return (
      <section aria-label="Sa mission">
        <Terrain
          scene={<TerrainScene scene="nuit" className={sceneClass} />}
          action={
            <>
              <button type="button" onClick={rest} className="btn btn-main md:px-8">
                C’est noté, on se repose
              </button>
              {canSkip && !quest.afterHardDay && (
                <button type="button" onClick={() => skipQuest(today, skips + 1)} className="btn-text self-center px-4">
                  Faire une mission quand même
                </button>
              )}
            </>
          }
        >
          {head}
          <p className="eyebrow">Sa mission</p>
          <BigTitle as="h2">{mission.title}</BigTitle>
          <p className="text-size-large leading-[1.4] text-body">{mission.detail}</p>
        </Terrain>
      </section>
    )
  }

  const { exercise } = quest.planned
  return (
    <section aria-label="Sa mission">
      <Terrain
        /* Texte agrandi ou écran bas : l’illustration disparaît d’abord, « Commencer » reste visible. */
        scene={exercise.scene && <TerrainScene scene={exercise.scene} className={sceneClass} />}
        action={
          <Link to="/mission" className="btn btn-main md:min-w-44">
            Commencer
          </Link>
        }
      >
        {head}
        <p className="eyebrow">
          {first ? 'Sa première mission' : 'Sa mission'} · {minutes}{' '}min
        </p>
        <BigTitle as="h2">{missionTitle(exercise)}</BigTitle>
        <p className="text-size-large leading-[1.4] text-body">{goalPurpose(quest.bossId)}</p>
      </Terrain>
    </section>
  )
}

/** Compte tout neuf : trois choses à faire ensuite, chacune disparaît une fois faite. */
function NextSteps({ onNote }: { onNote: () => void }) {
  const { dog, documents } = useData()
  const install = !DEMO && !isNative() && !isStandalone()
  const items: Stop[] = [
    ...(essentialsDone(dog.questionnaire) ? [] : [{ key: 'chien', title: 'Présenter votre chien', detail: 'Trois questions', to: '/questionnaire' }]),
    { key: 'sortie', title: 'Noter sa première sortie', detail: 'En deux touchers', onClick: onNote },
    ...(documents.length === 0 ? [{ key: 'carnet', title: 'Ajouter son carnet de santé', detail: 'Une photo suffit', to: '/document/nouveau' }] : []),
    ...(install ? [{ key: 'installer', title: `Mettre ${APP_NAME} sur votre téléphone`, detail: 'Trois étapes', to: '/installer' }] : []),
  ]
  return (
    <>
      <h2 className="title-section">Ensuite, à votre rythme</h2>
      <Stops label="Ensuite, à votre rythme" items={items} />
    </>
  )
}

/** Le prochain soin : « Prévu samedi », et « C’est fait » le jour venu. Jamais de rouge ni de retard compté. */
function useCareRow(): ReactNode {
  const { events } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  const toggle = useToggleDone()
  // Coché ici : la ligne reste, avec sa coche, le temps de la visite.
  const [checked, setChecked] = useState<string>()
  const care = events.find((e) => e.id === checked && e.done) ?? careOfDay(events, today)
  if (!care?.date) return null
  if (care.done || readOnly || !canCheck(care, today)) {
    return <Row icon={care.done ? <CheckIcon strokeWidth={2.5} /> : <HeartIcon />} tone={care.done ? 'vert' : 'soin'} title={care.title} detail={care.done ? 'C’est fait' : plannedShort(care.date, today)} to="/sante" />
  }
  const check = () => {
    setChecked(care.id)
    toggle(care)
  }
  return (
    <Row
      icon={<HeartIcon />}
      tone="soin"
      title={care.title}
      detail={plannedShort(care.date, today)}
      action={
        <button type="button" onClick={check} aria-label={`C’est fait\u00a0: ${care.title}`} className="btn btn-secondary min-h-11 shrink-0 px-4 text-size-medium text-primary-dark">
          C’est fait
        </button>
      }
    />
  )
}

/** T-013 : une pesée par mois tant qu’il grandit. Une ligne discrète, « Peser » ouvre la pesée ; elle part une fois le poids noté. */
function useWeighRow(): ReactNode {
  const { dog, weights } = useData()
  const today = useToday()
  const last = weights[0]?.date
  if (useReadOnly() || !weighingDue({ today, birthDate: dog.birthDate, lastWeighed: last })) return null
  const title = last ? 'Sa pesée du mois' : 'Sa première pesée'
  return (
    <Row
      icon={<StarIcon />}
      tone="soin"
      title={title}
      detail={last ? `Pesé le ${formatShort(last, parseISO(today).y)}` : 'Pour suivre sa croissance'}
      action={
        <Link to="/sante/poids?ajouter=1" aria-label={`Peser\u00a0: ${title}`} className="btn btn-secondary min-h-11 shrink-0 px-4 text-size-medium text-primary-dark">
          Peser
        </Link>
      }
    />
  )
}

/** « Ensuite, aujourd’hui » : ses sorties, le prochain soin, un souvenir. Une fois tout fait : sa journée, et demain. */
function NextToday({ outings, allDone }: { outings: ReactNode; allDone: boolean }) {
  const readOnly = useReadOnly()
  const { quest, tomorrow, minutes } = useQuest()
  const care = useCareRow()
  const weigh = useWeighRow()
  return (
    <section aria-labelledby="ensuite" className="flex flex-col gap-4">
      <h2 id="ensuite" className="title-section md:text-size-headline">
        {allDone ? 'Sa journée' : 'Ensuite, aujourd’hui'}
      </h2>
      <div className="flex flex-col gap-4 land:grid land:grid-cols-[minmax(0,5fr)_minmax(0,4fr)] land:items-start land:gap-(--gap) [.texte-tres-grand_&]:flex">
        {outings}
        <div className="flex min-w-0 flex-col gap-4">
          {allDone && !readOnly && (
            <RowCard label="Sa mission">
              <Row icon={<CheckIcon strokeWidth={2.5} />} title={quest.planned ? missionTitle(quest.planned.exercise) : 'Journée de repos'} detail="C’est fait" />
              <Row icon={<TargetIcon />} title="Demain" detail={tomorrow.planned ? `${missionTitle(tomorrow.planned.exercise)}, ${minutes}\u00a0min` : 'Journée de repos'} to="/apprendre" />
            </RowCard>
          )}
          {(care || weigh) && (
            <RowCard label="Sa santé">
              {care}
              {weigh}
            </RowCard>
          )}
          {!readOnly && (
            <Link to="/noter" className="btn btn-tertiary min-h-14">
              <PlusIcon size={20} />
              Noter un souvenir
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}

/** App iOS : une balade commencée au GPS se termine d’ici, pour ne rien perdre ; avec la carte, elle se reprend aussi. */
function UnfinishedWalk() {
  const walk = useCurrentWalk()
  if (!walk) return null
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(walk.startedAt)) / 60_000))
  return (
    <section aria-label="Balade en cours" className="card flex flex-col gap-3 p-[18px]">
      <h2 className="title-section">{walk.stoppedAt ? 'Balade à enregistrer' : `Balade en cours · ${minutes < 1 ? 'à l’instant' : minutesLabel(minutes)}`}</h2>
      <p className="text-size-large leading-[1.4] text-body">{walk.stoppedAt ? 'Elle est gardée sur l’iPhone. Terminez-la pour l’ajouter au Journal.' : walk.recording ? 'Le GPS l’enregistre, même écran verrouillé.' : 'L’enregistrement s’est arrêté quand l’app s’est fermée.'}</p>
      <div className="flex gap-2.5">
        {WALK_MAP && !walk.stoppedAt && (
          <Link to="/balade-en-cours" className="btn btn-secondary flex-1 text-primary-dark">
            {walk.recording ? 'Voir la balade' : 'Reprendre'}
          </Link>
        )}
        <Link to="/balade-en-cours?terminer=1" className="btn btn-tertiary flex-1">
          Terminer
        </Link>
      </div>
    </section>
  )
}

/**
 * Aujourd’hui (T-136, maquettes E-Accueil, E-AccueilFait et E-AccueilVide) : la mission du jour toujours en haut, seule
 * action orange, sur le terrain menthe ; puis « Ensuite, aujourd’hui » : ses trois sorties, le prochain soin et « Noter un souvenir ».
 */
export default function Today() {
  const { dog, walks, entries, dailyQuests } = useData()
  const readOnly = useReadOnly()
  const today = useToday()
  const { state } = useLocation()
  const { done } = useQuest()
  const [noting, setNoting] = useState<ToNote>()
  const [now, setNow] = useState(() => minutesOfDay(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setNow(minutesOfDay(new Date())), 60_000)
    return () => clearInterval(timer)
  }, [])

  const times = walkTimes(dog.walkTimes)
  const day = walks.find((w) => w.date === today)
  const walksDone = day?.done ?? {}
  const todayWalks = walksOfDay(entries, today, day?.noted)
  const budget = dayBudget({ birthDate: dog.birthDate, today, times, done: walksDone, walks: todayWalks, now })
  const plan = walkDayPlan({ times, done: walksDone, walks: todayWalks, budget, now })
  const note = (slot: WalkSlot) => setNoting({ date: today, slot, time: times[slot], name: sortieName(times[slot]), ...(budget ? { advised: budget.perWalk } : {}) })
  const allDone = done && plan.slots.every((s) => s.state === 'faite')
  const fresh = !readOnly && isFresh({ walks, entries, quests: dailyQuests })
  // La première sortie à noter : la dernière dont l’heure est passée, sinon celle du matin.
  const firstOuting = [...plan.slots].reverse().find((s) => timeToMinutes(times[s.slot]) <= now)?.slot ?? 'matin'

  return (
    <div className={`flex flex-col gap-5 px-5 md:gap-(--gap) md:px-page ${(state as { fromOpening?: boolean } | null)?.fromOpening ? 'op-arrive' : ''}`}>
      {readOnly ? (
        <Terrain scene={<TerrainScene scene="flair" className={sceneClass} />}>
          <DayHead />
        </Terrain>
      ) : (
        <MissionTop allDone={allDone} />
      )}
      {!readOnly && <UnfinishedWalk />}
      <TestConsentCard />
      {fresh ? <NextSteps onNote={() => note(firstOuting)} /> : <NextToday allDone={allDone} outings={<OutingsCard plan={plan} times={times} {...(budget ? { advised: budget.next } : {})} onNote={note} />} />}

      {/* Sorties repérées et balades enregistrées seules (app iOS) : hors de la première version. */}
      {WALK_MAP && !readOnly && (
        <>
          <DetectedBanner />
          <AutoWalkCard />
        </>
      )}
      {/* Une balade déjà enregistrée par l’iPhone et pas encore confirmée reste proposée : rien n’est perdu. */}
      {!readOnly && <AutoWalkPrompt />}

      {noting && <NoteSheet walk={noting} onClose={() => setNoting(undefined)} />}
    </div>
  )
}
