import { type CSSProperties } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { gameById, GAME_MOMENTS } from '../../content/games'
import { useReadOnly } from '../../firebase/viewer'
import { place } from '../../lib/garden'
import { useBack } from '../../lib/useBack'
import { TerrainScene } from '../training/Illustration'

const pill = 'flex min-h-9 items-center rounded-full bg-surface px-3.5 py-1 text-[0.9412rem] font-bold'

/** Un jeu (T-147) : ce qu’il faut, comment faire, plus facile ou plus difficile. Il se note comme un souvenir. */
export default function GameScreen() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const back = useBack('/jeux')
  const readOnly = useReadOnly()
  const game = gameById(id)
  if (!game) return <Navigate to="/jeux" replace />

  // Un proche invité lit les jeux, sans rien noter.
  const action = readOnly ? undefined : (
    <button type="button" onClick={() => navigate(`/noter?jeu=${game.id}`)} className="btn btn-main w-full md:w-auto md:px-8">
      On y a joué, je le note
    </button>
  )

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label="Retour" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+120px)] md:gap-(--gap) md:px-page md:pb-10">
        <Terrain scene={<TerrainScene scene={game.scene} className="h-[170px] md:h-[270px] land:h-[290px] [.texte-grand_&]:hidden" />} action={action} actionDes="ipad">
          <h1 className="title-screen">{game.name}</h1>
          <p className="text-[1rem] leading-[1.4] text-body">{place(game.why)}</p>
          <div className="flex flex-wrap gap-2">
            <span className={pill}>
              {game.minutes}
              {'\u00a0'}min
            </span>
            <span className={pill}>{GAME_MOMENTS.find((m) => m.id === game.moment)!.name}</span>
          </div>
        </Terrain>

        <div className="cols">
          <div className="col">
            <section className="card flex flex-col gap-1.5 p-[18px]">
              <h2 className="title-card">Ce qu’il faut</h2>
              <p className="text-[1rem] leading-[1.4] text-body">{place(game.needs)}.</p>
            </section>
            <section className="flex flex-col gap-4">
              <h2 className="title-section">Comment jouer</h2>
              <ol className="pas m-0 list-none p-0">
                {game.steps.map((text, i) => (
                  <li key={text} className="bloc-entre relative flex min-h-16 items-start gap-3.5 pb-4 last:min-h-0 last:pb-0" style={{ '--n': i } as CSSProperties}>
                    <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-terrain text-[1rem] leading-none font-bold text-encre">{i + 1}</span>
                    <span className="pt-[3px] text-[1rem] leading-7">{place(text)}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
          <div className="col">
            <section className="card flex flex-col gap-3 p-[18px]">
              <div className="flex flex-col gap-1">
                <h2 className="title-card">Plus facile</h2>
                <p className="text-[1rem] leading-[1.4] text-body">{place(game.easier)}</p>
              </div>
              <div className="flex flex-col gap-1">
                <h2 className="title-card">Plus difficile</h2>
                <p className="text-[1rem] leading-[1.4] text-body">{place(game.harder)}</p>
              </div>
            </section>
            <section className="flex flex-col gap-2 rounded-card bg-gold-soft p-[18px]">
              <h2 className="title-card">Bon à savoir</h2>
              {game.caution && <p className="text-[1rem] leading-[1.4] font-semibold">{place(game.caution)}</p>}
              <p className="text-[1rem] leading-[1.4]">{place('Arrêtez-vous pendant qu’il s’amuse encore. Les friandises se retirent de sa ration du jour.')}</p>
              <p className="text-[0.9412rem]">Jeu à vérifier avec votre éducateur.</p>
            </section>
            <p className="flex min-h-11 flex-wrap items-center gap-x-1 text-[0.9412rem] text-discret">
              Idée inspirée de{'\u00a0'}:{' '}
              <a href={game.source.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold text-primary underline">
                {game.source.name}
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            </p>
          </div>
        </div>
      </main>
      {action && (
        <div className="dock md:hidden">
          <div className="dock-in">{action}</div>
        </div>
      )}
    </div>
  )
}
