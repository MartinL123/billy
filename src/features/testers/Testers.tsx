import { useCallback, useEffect, useState } from 'react'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { readTesters } from '../../firebase/testWeeks'
import { formatLong } from '../../lib/dates'
import { lastWeek, TEST_GOAL, TEST_WEEKS, weekStates, type Tester, type WeekState } from '../../lib/testWeeks'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'

const STATES: Record<WeekState, { label: string; mark: string; look: string }> = {
  active: { label: 'active', mark: '✓', look: 'border-primary bg-primary text-white' },
  vide: { label: 'rien noté', mark: '–', look: 'border-divider bg-placeholder text-text' },
  'en-cours': { label: 'en cours, rien noté encore', mark: '…', look: 'border-primary bg-surface text-primary' },
  'a-venir': { label: 'à venir', mark: '', look: 'border-dashed border-divider bg-surface text-muted' },
}

function Weeks({ tester, today }: { tester: Tester; today: string }) {
  return (
    <ol className="m-0 grid list-none grid-cols-4 gap-2 p-0">
      {weekStates(tester, today).map((state, i) => (
        <li key={i} aria-label={`Semaine ${i + 1}\u00a0: ${STATES[state].label}`} className={`flex min-h-11 items-center justify-center gap-1 rounded-field border-2 border-solid text-[0.8824rem] font-bold ${STATES[state].look}`}>
          <span aria-hidden="true">
            S{i + 1} {STATES[state].mark}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** `#/testeurs` (T-139), sans lien dans l’app : pour Martin, qui revient chaque semaine. Fermé aux autres par firestore.rules. */
export default function Testers() {
  const today = useToday()
  const back = useBack('/')
  const [testers, setTesters] = useState<Tester[]>()
  const [error, setError] = useState<'reserve' | 'reseau'>()
  const load = useCallback(() => {
    setError(undefined)
    readTesters()
      .then(setTesters)
      .catch((e: { code?: string }) => setError(e.code === 'permission-denied' ? 'reserve' : 'reseau'))
  }, [])
  useEffect(load, [load])

  const { active, pending } = lastWeek(testers ?? [], today)
  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label="Aujourd’hui" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+40px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">Qui revient</h1>
          {testers && testers.length > 0 && (
            <p className="text-[1rem] leading-[1.4] text-body">
              <strong className="text-text">
                {active} sur {testers.length} en semaine {TEST_WEEKS}.
              </strong>{' '}
              Objectif{'\u00a0'}: {TEST_GOAL} sur 10.{pending > 0 && ` ${pending > 1 ? `${pending} testeurs n’ont pas fini leurs` : 'Un testeur n’a pas fini ses'} ${TEST_WEEKS} semaines.`}
            </p>
          )}
        </Terrain>
        {error === 'reserve' && <p role="alert">Cette page est réservée à Martin.</p>}
        {error === 'reseau' && (
          <div role="alert" className="flex flex-col gap-3">
            <p>La liste n’a pas pu être lue. Vérifiez votre connexion.</p>
            <button type="button" onClick={load} className="btn btn-primary">
              Réessayer
            </button>
          </div>
        )}
        {!error && !testers && <p role="status">Lecture…</p>}
        {!error && testers?.length === 0 && <p className="text-[1rem] leading-[1.4]">Personne n’a encore dit oui. La question s’affiche sur Aujourd’hui, chez chaque testeur.</p>}
        {!error && testers && testers.length > 0 && (
          <>
            <ul className="m-0 flex list-none flex-col gap-3 p-0 md:grid md:grid-cols-2">
              {testers.map((t) => (
                <li key={t.email} className="card flex flex-col gap-3 p-[18px]">
                  <div>
                    <h2 className="text-[1rem] font-bold [overflow-wrap:anywhere]">{t.email}</h2>
                    <p className="text-[0.9412rem] text-body">Depuis le {formatLong(t.startedOn)}</p>
                  </div>
                  <Weeks tester={t} today={today} />
                </li>
              ))}
            </ul>
            <p className="text-[0.9412rem] leading-[1.4] text-body">Coche verte{'\u00a0'}: au moins une chose notée dans la semaine. Un testeur absent de la liste n’a pas dit oui.</p>
          </>
        )}
      </main>
    </div>
  )
}
