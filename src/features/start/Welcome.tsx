import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { goalPurpose, missionTitle } from '../../content/phrases'
import { useData } from '../../firebase/store'
import { awardBone } from '../../firebase/training'
import { welcomeBone } from '../../lib/bones'
import { startReason } from '../../lib/depart'
import { dogName } from '../../lib/dogName'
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
    <main className="mx-auto flex min-h-dvh max-w-page flex-col gap-5 px-5 pt-[calc(env(safe-area-inset-top)+32px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
      <div className="flex flex-col items-center gap-3 text-center">
        <DogPhoto size={112} />
        <h1 className="title-screen">Tout est prêt pour {dogName(dog)}</h1>
        <p className="text-[1rem] leading-[1.4] text-balance text-body">Sa première mission dure {minutes === 3 ? 'trois' : minutes} minutes. Quelques friandises suffisent.</p>
      </div>
      {exercise && (
        <section aria-label="Sa première mission" className="card flex flex-col gap-3 p-[18px]">
          <p className="eyebrow">Sa première mission</p>
          <h2 className="title-mission">{missionTitle(exercise)}</h2>
          {exercise.scene && <Illustration scene={exercise.scene} className="h-[140px] bg-bg [@media(max-height:40em)]:hidden [.texte-grand_&]:hidden" />}
          <p className="text-[1rem] leading-[1.4] text-body">{startReason(dog.questionnaire?.answers?.depart) ?? goalPurpose(quest.bossId)}</p>
        </section>
      )}
      <div className="mt-auto flex flex-col gap-2 pt-2">
        <Link to={exercise ? '/mission' : '/'} replace className="btn btn-main min-h-14">
          Commencer
        </Link>
        <Link to="/" replace className="btn-text min-h-11 self-center px-4">
          Voir sa journée
        </Link>
      </div>
    </main>
  )
}
