import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckIcon, DocumentIcon, HeartIcon, NoteIcon, PawIcon, PlusIcon, ShareIcon, TargetIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { APP_NAME } from '../../appName'
import { goalPurpose, missionTitle } from '../../content/phrases'
import { WALK_MAP } from '../../features'
import { completeQuest, skipQuest } from '../../firebase/training'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { formatDayHeading } from '../../lib/dates'
import { dogName, ofDog } from '../../lib/dogName'
import { careOfDay, isFresh, plannedShort } from '../../lib/home'
import { canCheck } from '../../lib/healthScreen'
import { essentialsDone } from '../../lib/questionnaire'
import { minutesLabel } from '../../lib/journalTab'
import { QUEST_XP } from '../../lib/quest'
import { useToday } from '../../lib/useToday'
import { dayBudget, minutesOfDay, walkDayPlan, walksOfDay } from '../../lib/walkDay'
import { sortieName, timeToMinutes, walkTimes, type WalkSlot } from '../../lib/walks'
import { isNative } from '../../native'
import { isStandalone } from '../account/Install'
import { AutoWalkCard, AutoWalkPrompt } from '../autowalk/AutoWalk'
import { useCurrentWalk } from '../balades/useCurrentWalk'
import { useToggleDone } from '../calendar/EventRows'
import { DetectedBanner } from '../detected/DetectedOutings'
import { DogPhoto } from '../shop/DogPhoto'
import { Illustration } from '../training/Illustration'
import { NoteSheet, type ToNote } from './NoteSheet'
import { Outings } from './Outings'
import { useQuest } from './useQuest'

/** Le grand rond vert d’une chose faite. */
function DoneMark() {
  return (
    <span aria-hidden="true" className="mx-auto flex size-[72px] items-center justify-center rounded-full bg-primary text-white">
      <CheckIcon size={36} strokeWidth={3} />
    </span>
  )
}

/** La carte du haut, toujours la mission : à faire, faite, ou un jour de repos. Jamais remplacée par autre chose. */
function MissionCard({ allDone }: { allDone: boolean }) {
  const { dog } = useData()
  const today = useToday()
  const { quest, mission, minutes, done, skips, canSkip, first } = useQuest()
  const name = dogName(dog, 'debut')

  if (done)
    return (
      <section aria-label="Sa mission" className="card flex flex-col gap-3.5 p-[18px] text-center">
        <DoneMark />
        <h2 className="title-mission">{allDone ? 'C’est tout pour aujourd’hui' : 'Sa mission est faite'}</h2>
        <p className="text-[1rem] leading-[1.4] text-body">{allDone ? `${name} a eu sa mission et ses trois sorties. Belle soirée à tous les deux.` : 'Bravo à tous les deux. Il reste ses sorties, à votre rythme.'}</p>
        {allDone && <Illustration scene="flair" className="h-[140px] bg-bg [.texte-grand_&]:hidden" />}
      </section>
    )

  if (quest.kind === 'repos' || !quest.planned) {
    const rest = () => completeQuest(today, { kind: 'repos' }, skips, QUEST_XP)
    return (
      <section aria-label="Sa mission" className="card flex flex-col gap-3.5 p-[18px]">
        <p className="eyebrow">Sa mission</p>
        <h2 className="title-mission">{mission.title}</h2>
        <Illustration scene="nuit" className="h-[140px] bg-bg [.texte-grand_&]:hidden" />
        <p className="text-[1rem] leading-[1.4] text-body">{mission.detail}</p>
        <button type="button" onClick={rest} className="btn btn-main min-h-14">
          C’est noté, on se repose
        </button>
        {canSkip && !quest.afterHardDay && (
          <button type="button" onClick={() => skipQuest(today, skips + 1)} className="btn-text self-center px-4">
            Faire une mission quand même
          </button>
        )}
      </section>
    )
  }

  const { exercise } = quest.planned
  return (
    <section aria-label="Sa mission" className="card flex flex-col gap-3.5 p-[18px]">
      <p className="eyebrow">
        {first ? 'Sa première mission' : 'Sa mission'} · {minutes}{' '}min
      </p>
      <h2 className="title-mission">{missionTitle(exercise)}</h2>
      {/* Texte agrandi ou écran bas : l’illustration disparaît d’abord, « Commencer » reste visible. */}
      {exercise.scene && <Illustration scene={exercise.scene} className="h-[140px] bg-bg md:h-[200px] xl:h-[270px] [@media(max-height:34em)]:hidden [.texte-grand_&]:hidden" />}
      <p className="text-[1rem] leading-[1.4] text-body">{goalPurpose(quest.bossId)}</p>
      <Link to="/mission" className="btn btn-main min-h-14">
        Commencer
      </Link>
    </section>
  )
}

/** Compte tout neuf : trois choses à faire ensuite, chacune disparaît une fois faite. */
function NextSteps({ onNote }: { onNote: () => void }) {
  const { dog, documents } = useData()
  const install = !isNative() && !isStandalone()
  return (
    <>
      <h2 className="title-section -mb-1">Ensuite, à votre rythme</h2>
      <RowCard label="Ensuite, à votre rythme">
        {!essentialsDone(dog.questionnaire) && <Row icon={<NoteIcon />} title="Présenter votre chien" detail="Trois questions" to="/questionnaire" />}
        <Row icon={<PawIcon size={22} color="currentColor" />} title="Noter sa première sortie" detail="En deux touchers" onClick={onNote} />
        {documents.length === 0 && <Row icon={<DocumentIcon />} title="Ajouter son carnet de santé" detail="Une photo suffit" to="/document/nouveau" />}
        {install && <Row icon={<ShareIcon />} title={`Mettre ${APP_NAME} sur votre téléphone`} detail="Trois étapes" to="/installer" />}
      </RowCard>
    </>
  )
}

/** Le prochain soin : « Prévu samedi », et « C’est fait » le jour venu. Jamais de rouge ni de retard compté. */
function CareRow() {
  const { events } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  const toggle = useToggleDone()
  const care = careOfDay(events, today)
  if (!care?.date) return null
  const done = !readOnly && canCheck(care, today)
  return (
    <>
      <h2 className="title-section hidden md:block">À ne pas oublier</h2>
      <RowCard label="Son prochain soin">
      <Row
        icon={<HeartIcon />}
        tone="soin"
        title={care.title}
        detail={plannedShort(care.date, today)}
        {...(done
          ? {
              action: (
                <button type="button" onClick={() => toggle(care)} aria-label={`C’est fait\u00a0: ${care.title}`} className="btn btn-secondary min-h-11 shrink-0 px-4 text-[0.9412rem] text-primary-dark">
                  C’est fait
                </button>
              ),
            }
          : { to: '/sante' })}
      />
      </RowCard>
    </>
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
      <p className="text-[1rem] leading-[1.4] text-body">{walk.stoppedAt ? 'Elle est gardée sur l’iPhone. Terminez-la pour l’ajouter au Journal.' : walk.recording ? 'Le GPS l’enregistre, même écran verrouillé.' : 'L’enregistrement s’est arrêté quand l’app s’est fermée.'}</p>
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
 * action orange ; puis le prochain soin, ses trois sorties et « Noter un souvenir ».
 */
export default function Today() {
  const { dog, walks, entries, dailyQuests } = useData()
  const readOnly = useReadOnly()
  const today = useToday()
  const { state } = useLocation()
  const { done, minutes, tomorrow } = useQuest()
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
    <div className={`flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page ${(state as { fromOpening?: boolean } | null)?.fromOpening ? 'op-arrive' : ''}`}>
      <header className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[0.9412rem] leading-[1.4] text-muted">{formatDayHeading(today)}</p>
          <h1 className="title-screen [overflow-wrap:anywhere]">La journée {ofDog(dog)}</h1>
        </div>
        <Link to="/profil" aria-label={`Le profil ${ofDog(dog)}`} className="tap flex rounded-full no-underline md:hidden">
          <DogPhoto size={52} />
        </Link>
        {/* iPad et ordinateur : la photo est dans le menu, « Noter un souvenir » prend sa place. */}
        {!readOnly && !fresh && (
          <Link to="/noter" className="btn btn-tertiary hidden px-6 md:flex">
            <PlusIcon size={20} />
            Noter un souvenir
          </Link>
        )}
      </header>

      <div className="cols xl:grid-cols-[5fr_4fr]">
        <div className="col">
          {!readOnly && <MissionCard allDone={allDone} />}
          {!readOnly && <UnfinishedWalk />}
        </div>
        <div className="col">
          {fresh ? (
            <NextSteps onNote={() => note(firstOuting)} />
          ) : (
            <>
              <div className="flex flex-col gap-3 empty:hidden md:order-1">
                <CareRow />
              </div>
              <Outings plan={plan} times={times} advised={budget?.next} onNote={note} />
              {!readOnly && allDone && (
                <RowCard label="Demain">
                  <Row icon={<TargetIcon />} title="Demain" detail={tomorrow.planned ? `${missionTitle(tomorrow.planned.exercise)}, ${minutes}\u00a0min` : 'Journée de repos'} to="/apprendre" />
                </RowCard>
              )}
              {!readOnly && (
                <Link to="/noter" className="btn btn-tertiary min-h-14 md:hidden">
                  <PlusIcon size={20} />
                  Noter un souvenir
                </Link>
              )}
            </>
          )}

          {/* Sorties repérées et balades enregistrées seules (app iOS) : hors de la première version. */}
          {WALK_MAP && !readOnly && (
            <>
              <DetectedBanner />
              <AutoWalkCard />
            </>
          )}
          {/* Une balade déjà enregistrée par l’iPhone et pas encore confirmée reste proposée : rien n’est perdu. */}
          {!readOnly && <AutoWalkPrompt />}
        </div>
      </div>

      {noting && <NoteSheet walk={noting} onClose={() => setNoting(undefined)} />}
    </div>
  )
}
