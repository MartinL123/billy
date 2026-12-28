import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { StarIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { TabHead } from '../../components/TabBar'
import { BigTitle, Dots, mondeOf, Terrain } from '../../components/Terrain'
import { goalNext, goalTitle, missionTitle, territoryOf } from '../../content/phrases'
import { MAX_LEVEL } from '../../content/training'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { dogName } from '../../lib/dogName'
import { place } from '../../lib/garden'
import { stepsAcquired } from '../../lib/level'
import { BossIcon } from '../training/BossIcon'
import { TerrainScene } from '../training/Illustration'
import { useQuest } from '../today/useQuest'

const COUNT = ['', 'une chose', 'deux choses', 'trois choses']

/**
 * Une compétence en cours, sur la couleur de sa zone : son but en clair, ses cinq étapes, la prochaine. Sur téléphone, les
 * cartes se posent l’une sur l’autre quand on fait défiler (`.pile`).
 */
function GoalCard({ bossId, level, index }: { bossId: string; level: number; index: number }) {
  return (
    <Link
      to={`/competence/${bossId}`}
      state={{ retour: 'Apprendre' }}
      data-terrain={mondeOf(territoryOf(bossId))}
      style={{ '--n': index } as CSSProperties}
      className="carte-pile bloc-entre flex flex-col gap-4 rounded-[28px] bg-terrain p-5 text-text no-underline"
    >
      <span className="flex items-start gap-3">
        <span className="min-w-0 flex-1 font-display text-[1.5294rem] leading-[1.12] font-bold tracking-[-0.01em] md:text-[1.2941rem] land:text-[1.5294rem]">{goalTitle(bossId)}</span>
        <span className="shrink-0 text-encre">
          <BossIcon bossId={bossId} size={34} />
        </span>
      </span>
      <span role="img" aria-label={level ? `${level} étape${level > 1 ? 's' : ''} acquise${level > 1 ? 's' : ''}` : 'Première étape en cours'} className="mt-auto">
        <Dots total={MAX_LEVEL} filled={level} />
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
  const title = place('Il apprend, pas à pas')
  const intro = active.length ? `${dogName(dog, 'debut')} travaille ${COUNT[active.length]} en ce moment.` : `Choisissez ce que ${dogName(dog)} apprend en ce moment.`
  const scene = done ? 'flair' : (exercise?.scene ?? 'nuit')

  return (
    <div className="flex flex-col gap-5 px-5 md:gap-(--gap) md:px-page">
      {readOnly ? (
        <TabHead title={title} mot="pas à pas">
          {intro}
        </TabHead>
      ) : (
        <Terrain
          scene={<TerrainScene scene={scene} className="h-[270px] land:h-[300px] [.texte-grand_&]:hidden" />}
          sceneDes="ipad"
          action={
            <section aria-label="La mission du jour" className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
              <div className="flex items-end gap-3">
                <div className="min-w-0 flex-1 self-center">
                  <p className="eyebrow">{!done && exercise ? `Aujourd’hui · ${minutes}\u00a0min` : 'Aujourd’hui'}</p>
                  <h2 className="title-section">{done ? 'Sa mission est faite' : exercise ? missionTitle(exercise) : 'Journée de repos'}</h2>
                </div>
                <div className="-mr-3 w-[46%] shrink-0 md:hidden [.texte-grand_&]:hidden">
                  <TerrainScene scene={scene} />
                </div>
              </div>
              {!done && exercise && (
                <Link to="/mission" className="btn btn-main md:-order-1 md:min-w-44">
                  Commencer
                </Link>
              )}
            </section>
          }
        >
          <BigTitle mot="pas à pas">{title}</BigTitle>
          <p className="text-[1rem] leading-[1.4] text-body">{intro}</p>
        </Terrain>
      )}

      <div className="pile">
        {active.map((id, i) => (
          <GoalCard key={id} bossId={id} level={bossProgress[id]?.level ?? 0} index={i} />
        ))}
      </div>
      <div className="flex flex-col gap-4 md:grid md:grid-cols-2 md:items-center md:gap-(--gap)">
        {!readOnly && (
          <Link to="/en-cours" className="btn btn-tertiary min-h-14 md:order-1">
            {place('Changer ce qu’il apprend')}
          </Link>
        )}
        <RowCard>
          <Row icon={<StarIcon />} tone="or" title={place('Ce qu’il sait déjà faire')} detail={known ? `${known} étape${known > 1 ? 's' : ''} acquise${known > 1 ? 's' : ''}` : 'Ses étapes acquises s’afficheront ici'} to="/billy/progres" />
        </RowCard>
      </div>
    </div>
  )
}
