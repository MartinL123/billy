import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { progressFeed } from '../../lib/billyPage'
import { useMedia } from '../../lib/useMedia'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { ProgressList } from './ProgressList'

/** « Voir tous ses progrès » (T-104) : le fil complet, du plus récent au plus ancien. */
export default function AllProgress() {
  const { entries, xpLog, bossProgress } = useData()
  const today = useToday()
  const back = useBack('/apprendre')
  const items = progressFeed(entries, xpLog, bossProgress)
  // À partir de l’iPad, la suite de la liste passe dans une deuxième carte.
  const two = useMedia('(min-width: 768px)') && items.length > 6
  const half = Math.ceil(items.length / 2)
  const parts = two ? [items.slice(0, half), items.slice(half)] : [items]
  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label="Apprendre" onClick={back} />
      </header>
      <main className="flex flex-col gap-4 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+40px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">Ses progrès</h1>
        </Terrain>
        {items.length ? (
          <div className={two ? 'cols' : undefined}>
            {parts.map((part, i) => (
              <div key={i} className="card px-4 py-1">
                <ProgressList items={part} today={today} back="Ses progrès" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted">Ses étapes acquises et ses séances « Super » s’afficheront ici.</p>
        )}
      </main>
    </div>
  )
}
