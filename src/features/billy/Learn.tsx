import { Link } from 'react-router-dom'
import { CheckIcon, ChevronRightIcon, StarIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { TabHead } from '../../components/TabBar'
import { goalNext, goalTitle, inkOn, missionTitle, territoryOf } from '../../content/phrases'
import { MAX_LEVEL } from '../../content/training'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { dogName } from '../../lib/dogName'
import { place } from '../../lib/garden'
import { stepsAcquired } from '../../lib/level'
import { BossIcon } from '../training/BossIcon'
import { Illustration } from '../training/Illustration'
import { useQuest } from '../today/useQuest'

const COUNT = ['', 'une chose', 'deux choses', 'trois choses']

/** Une compétence en cours : son but en clair, ses cinq étapes, la prochaine. */
function GoalCard({ bossId, level }: { bossId: string; level: number }) {
  const color = inkOn(territoryOf(bossId))
  return (
    <Link to={`/competence/${bossId}`} state={{ retour: 'Apprendre' }} className="tap card flex flex-col gap-3 p-[18px] text-text no-underline">
      <span className="flex items-center gap-3">
        <span style={{ color }} className="shrink-0">
          <BossIcon bossId={bossId} size={32} />
        </span>
        <span className="min-w-0 flex-1 text-[1rem] leading-[1.3] font-bold">{goalTitle(bossId)}</span>
        <ChevronRightIcon size={20} className="shrink-0 text-muted" />
      </span>
      <span role="img" aria-label={level ? `${level} étape${level > 1 ? 's' : ''} acquise${level > 1 ? 's' : ''}` : 'Première étape en cours'} className="grid grid-cols-5 gap-2">
        {Array.from({ length: MAX_LEVEL }, (_, i) => (
          <span key={i} className={`h-[7px] rounded-full ${i < level ? '' : 'bg-border'}`} style={i < level ? { background: color } : undefined} />
        ))}
      </span>
      <span className="text-[0.9412rem] leading-[1.4] text-body">{goalNext(bossId, level)}</span>
    </Link>
  )
}

/** Apprendre (T-136, maquette E-Billy) : la mission du jour, ce qu’il travaille en ce moment, ce qu’il sait déjà. */
export default function Learn() {
  const { dog, bossProgress } = useData()
  const readOnly = useReadOnly()
  const { quest, minutes, done, active } = useQuest()
  const known = stepsAcquired(bossProgress)
  const exercise = quest.planned?.exercise

  return (
    <div className="flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page">
      <TabHead
        title="Apprendre"
        actions={
          !readOnly && (
            <Link to="/en-cours" className="btn btn-tertiary px-6">
              Changer
            </Link>
          )
        }
      >
        {active.length ? `${dogName(dog, 'debut')} travaille ${COUNT[active.length]} en ce moment.` : `Choisissez ce que ${dogName(dog)} apprend en ce moment.`}
      </TabHead>

      <div className="cols">
        <div className="col">
          {!readOnly && (
            <section aria-label="La mission du jour" className="card flex flex-col gap-3.5 p-[18px]">
              <div className="flex items-center gap-3.5">
                {done ? (
                  <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-white">
                    <CheckIcon size={28} strokeWidth={3} />
                  </span>
                ) : (
                  <span className="w-24 shrink-0 md:hidden [.texte-tres-grand_&]:hidden">
                    <Illustration scene={exercise?.scene ?? 'nuit'} className="h-20 bg-bg" />
                  </span>
                )}
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="eyebrow">{done ? 'Aujourd’hui' : exercise ? `Aujourd’hui · ${minutes}\u00a0min` : 'Aujourd’hui'}</p>
                  <h2 className="title-section">{done ? 'Sa mission est faite' : exercise ? missionTitle(exercise) : 'Journée de repos'}</h2>
                </div>
              </div>
              {!done && (
                <div className="hidden md:block [.texte-grand_&]:hidden">
                  <Illustration scene={exercise?.scene ?? 'nuit'} className="h-[200px] bg-bg xl:h-[250px]" />
                </div>
              )}
              {!done && exercise && (
                <Link to="/mission" className="btn btn-main min-h-14">
                  Commencer
                </Link>
              )}
            </section>
          )}
          {/* Sur téléphone : après ce qu’il apprend en ce moment. */}
          <div className="order-1 md:order-none">
            <RowCard>
              <Row icon={<StarIcon />} tone="or" title={place('Ce qu’il sait déjà faire')} detail={known ? `${known} étape${known > 1 ? 's' : ''} acquise${known > 1 ? 's' : ''}` : 'Ses étapes acquises s’afficheront ici'} to="/billy/progres" />
            </RowCard>
          </div>
        </div>
        <div className="col">
          {active.map((id) => (
            <GoalCard key={id} bossId={id} level={bossProgress[id]?.level ?? 0} />
          ))}
          {!readOnly && (
            <Link to="/en-cours" className="btn btn-tertiary min-h-14 md:hidden">
              {place('Changer ce qu’il apprend')}
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
