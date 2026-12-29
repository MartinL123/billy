import { useState } from 'react'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { CheckIcon } from '../../components/Icons'
import { useToast } from '../../components/Toast'
import { inkOn, SKILLS, stepShort, TERRITORIES } from '../../content/phrases'
import { MAX_LEVEL } from '../../content/training'
import { updateDog } from '../../firebase/db'
import { useData } from '../../firebase/store'
import { activeSkills, MAX_ACTIVE, skillHints, toggleActive } from '../../lib/active'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { BossIcon } from '../training/BossIcon'
import { place } from '../../lib/garden'

/** « En cours » : le maître choisit lui-même jusqu’à 3 compétences. La quête du jour pioche dedans. */
export default function EnCours() {
  const { dog, events, bossProgress } = useData()
  const today = useToday()
  const back = useBack('/apprendre')
  const toast = useToast()
  const [chosen, setChosen] = useState(() => activeSkills(dog.activeSkills, dog.traits ?? [], bossProgress))
  const [refused, setRefused] = useState(false)
  // Les peurs déclarées au questionnaire : ses réactions, ou les anciennes cases tant qu’il n’a pas été refait.
  const fears = dog.reactions ? dog.reactions.filter((r) => r.reaction === 'peur').map((r) => r.situation) : [...(dog.fears ?? []), dog.fearsOther ?? ''].filter(Boolean)
  const hints = skillHints(fears, dog.traits ?? [], events, today)

  const toggle = (id: string) => {
    const result = toggleActive(chosen, id)
    setChosen(result.chosen)
    setRefused(result.refused)
  }

  const save = () => {
    updateDog({ activeSkills: chosen })
    toast('Compétences en cours enregistrées')
    back()
  }

  return (
    <div className="relative mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center justify-between px-4 md:px-page">
        <BackLink label="Apprendre" onClick={back} className="min-w-[92px]" />
        <span className="text-lg font-bold md:hidden">En cours</span>
        <div className="w-[92px] md:hidden" />
      </header>

      <main className="flex flex-col gap-4 px-5 pt-2 pb-safe-32.5 md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen md:pr-72">Sur quoi travailler en ce moment ?</h1>
        </Terrain>
        <p className="text-size-large leading-[1.4] text-body md:max-w-[640px]">
          Choisissez jusqu’à <strong>{MAX_ACTIVE} compétences</strong>. La mission du jour vous proposera leurs exercices, à tour de rôle. Les autres ne sont pas oubliées : elles reviennent de temps en temps en révision.
        </p>
        <p aria-live="polite" className="self-start rounded-full bg-primary-soft px-3.5 py-1.5 text-size-regular font-bold text-primary-dark">
          {chosen.length} choisie{chosen.length > 1 ? 's' : ''} sur {MAX_ACTIVE}
        </p>

        <div className="contents md:block md:columns-2 md:gap-(--gap)">
          {TERRITORIES.map((territory) => (
            <section key={territory.tier} className="flex flex-col gap-2 md:mb-5 md:block md:space-y-2">
              <h2 className="mt-1 surtitre" style={{ color: inkOn(territory) }}>
                {territory.name}
              </h2>
              {SKILLS.filter((s) => s.tier === territory.tier).map((skill) => {
                const acquired = bossProgress[skill.id]?.level ?? 0
                const mastered = acquired >= MAX_LEVEL
                const on = chosen.includes(skill.id)
                const hint = hints[skill.id]
                const body = (
                  <>
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full" style={{ background: on ? territory.color : territory.soft, color: on ? 'var(--color-surface)' : territory.color }}>
                      <BossIcon bossId={skill.id} size={22} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-size-large leading-tight font-bold">{skill.name}</span>
                      <span className="text-sm leading-snug text-body">{mastered ? 'Maîtrisé · revu de temps en temps' : stepShort(skill.id, acquired + 1)}</span>
                      {hint && !mastered && <span className={`text-size-caption leading-snug font-semibold ${hint.kind === 'doux' ? 'text-milestone-dark' : 'text-primary'}`}>{hint.text}</span>}
                    </span>
                  </>
                )
                if (mastered) {
                  return (
                    <div key={skill.id} className="flex min-h-16 w-full break-inside-avoid items-center gap-3 rounded-field border-2 border-solid border-border bg-surface px-3.5 py-2.5">
                      {body}
                      <span className="shrink-0 rounded-lg bg-gold-soft px-2 py-1 text-size-caption font-bold text-gold-ink">Maîtrisé</span>
                    </div>
                  )
                }
                return (
                  <button
                    key={skill.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(skill.id)}
                    className="flex min-h-16 w-full break-inside-avoid items-center gap-3 rounded-field border-2 border-solid px-3.5 py-2.5 text-left text-text"
                    style={{ borderColor: on ? territory.color : 'var(--color-border)', background: on ? territory.soft : 'var(--color-surface)' }}
                  >
                    {body}
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-solid text-white" style={{ borderColor: on ? territory.color : 'var(--color-line-strong)', background: on ? territory.color : 'var(--color-surface)' }}>
                      {on && <CheckIcon size={18} strokeWidth={3} />}
                    </span>
                  </button>
                )
              })}
            </section>
          ))}
        </div>
      </main>

      <div className="dock md:absolute md:inset-x-auto md:top-safe-16 md:right-(--gutter) md:bottom-auto md:w-64">
        <div className="dock-in">
          {refused && (
            <p role="alert" className="rounded-field bg-info-soft px-3.5 py-2.5 text-size-regular leading-snug text-info-ink">
              Pour en choisir une autre, décochez-en d’abord une. {place('Ce qu’il a déjà appris reste acquis.')}
            </p>
          )}
          <button type="button" onClick={save} className="btn btn-main w-full">
            Enregistrer
          </button>
        </div>
      </div>
    </div>
  )
}
