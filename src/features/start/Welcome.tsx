import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { goalPurpose, missionTitle } from '../../content/phrases'
import { BigTitle, Terrain } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { awardBone } from '../../firebase/training'
import { welcomeBone } from '../../lib/bones'
import { startReason } from '../../lib/depart'
import { dogName } from '../../lib/dogName'
import { missionNeeds } from '../../lib/training-plan'
import { useToday } from '../../lib/useToday'
import { DogPhoto } from '../shop/DogPhoto'
import { useQuest } from '../today/useQuest'
import { Illustration } from '../training/Illustration'

/** La fin du départ (T-136, maquette E-Bienvenue) : tout est prêt, et la première mission à un toucher. */
export default function Welcome() {
  const { dog, bones } = useData()
  const today = useToday()
  const { quest, minutes } = useQuest()
  const exercise = quest.planned?.exercise
  // +10 os pour bien commencer (R-035), une seule fois : l’identifiant est fixe. Rien ne s’affiche (os cachés).
  const gift = welcomeBone(today)
  const given = bones.some((b) => b.id === gift.id)
  useEffect(() => {
    if (!given) awardBone(gift)
    // Une fois, à l’arrivée sur l’écran.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <div className="md:bg-terrain">
    <main className="mx-auto flex min-h-dvh max-w-page flex-col gap-5 px-5 pt-safe-8 md:pb-safe-5 md:max-w-[calc(var(--page)+2*var(--gutter))] md:justify-center md:px-page">
      <div className="cols md:items-center">
        <div className="col">
          <Terrain className="terrain-tel">
            <div className="flex flex-col items-center gap-3 text-center md:items-start md:text-left">
              <span className="flex rounded-full border-4 border-solid border-surface">
                <DogPhoto size={112} />
              </span>
              <BigTitle mot={dogName(dog)}>{`Tout est prêt pour ${dogName(dog)}`}</BigTitle>
              <p className="text-size-large leading-[1.4] text-balance text-body">Sa première mission dure {minutes === 3 ? 'trois' : minutes} minutes. {exercise?.needs ? `Il vous faut\u00a0: ${missionNeeds(dog.treats, exercise.needs)}.` : 'Quelques friandises suffisent.'}</p>
            </div>
          </Terrain>
          {/* L’action reste en bas de l’écran, même quand le texte agrandi fait défiler la page (T-142). */}
          <div className="action-bas order-2 mt-auto pt-2 md:order-none md:mt-0">
            <Link to={exercise ? '/mission' : '/'} replace className="btn btn-main">
              Commencer
            </Link>
            <Link to="/" replace className="btn-text min-h-11 self-center px-4">
              Voir sa journée
            </Link>
          </div>
        </div>
        <div className="col">
          {exercise && (
            <section aria-label="Sa première mission" className="card order-1 flex md:order-none flex-col gap-3 p-[18px]">
              <p className="eyebrow">Sa première mission</p>
              <h2 className="title-mission">{missionTitle(exercise)}</h2>
              {exercise.scene && <Illustration scene={exercise.scene} className="h-[140px] bg-bg md:h-[240px] [@media(max-height:40em)]:hidden [.texte-grand_&]:hidden" />}
              <p className="text-size-large leading-[1.4] text-body">{startReason(dog.questionnaire?.answers?.depart, quest.bossId) ?? goalPurpose(quest.bossId)}</p>
            </section>
          )}
        </div>
      </div>
    </main>
    </div>
  )
}
