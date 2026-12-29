import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PRIVATE_TEST } from '../../features'
import { useData } from '../../firebase/store'
import { followTest, joinTest, leaveTest } from '../../firebase/testWeeks'
import { useReadOnly } from '../../firebase/viewer'
import { formatLong } from '../../lib/dates'

/** T-139 : l’accord du profil, connu de ce qui note les activités. */
export function TestSync() {
  const startedOn = useData().dog.testConsent?.startedOn
  useEffect(() => {
    followTest(startedOn)
    return () => followTest(undefined)
  }, [startedOn])
  return null
}

/** Sur Aujourd’hui, une seule fois : dire oui ou non. Les deux réponses ont le même poids, et tout marche pareil ensuite. */
export function TestConsentCard() {
  const { dog } = useData()
  const readOnly = useReadOnly()
  if (!PRIVATE_TEST || readOnly || dog.testConsent) return null
  return (
    <section aria-labelledby="test-prive" className="card flex flex-col gap-3 p-[18px]">
      <h2 id="test-prive" className="title-section">
        Aider Martin à améliorer l’app{'\u00a0'}?
      </h2>
      <p className="text-size-large leading-[1.4] text-body">Pendant 4 semaines, il verrait votre <span className="whitespace-nowrap">e-mail</span> et les semaines où vous notez quelque chose. Jamais quoi.</p>
      <div className="grid grid-cols-2 gap-2.5 md:max-w-[420px]">
        <button type="button" onClick={() => leaveTest(false)} className="btn btn-secondary">
          Non merci
        </button>
        <button type="button" onClick={joinTest} className="btn btn-primary">
          D’accord
        </button>
      </div>
      <Link to="/confidentialite" className="btn-text min-h-11 self-start">
        Vos données et vous
      </Link>
    </section>
  )
}

/** Dans « Vos données et vous », depuis le profil : sa réponse, et comment en changer. */
export function TestConsentSetting() {
  const { dog } = useData()
  const readOnly = useReadOnly()
  if (!PRIVATE_TEST || readOnly) return null
  const startedOn = dog.testConsent?.startedOn
  return (
    <section className="mb-6 flex flex-col gap-3">
      <h2 className="title-section">Votre accord pour le test</h2>
      <p className="text-size-large leading-snug text-body">
        {startedOn ? `Vous avez dit oui le ${formatLong(startedOn)}. Si vous arrêtez, votre ligne est effacée.` : 'Martin ne voit pas vos semaines. Vous pouvez dire oui quand vous voulez.'}
      </p>
      <button type="button" onClick={() => (startedOn ? leaveTest(true) : joinTest())} className="btn btn-tertiary">
        {startedOn ? 'Ne plus partager' : 'Dire oui'}
      </button>
    </section>
  )
}
