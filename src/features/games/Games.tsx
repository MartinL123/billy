import { useNavigate, useSearchParams } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { Row, RowCard } from '../../components/Rows'
import { BigTitle, Terrain } from '../../components/Terrain'
import { GAME_MOMENTS, gameOfDay, GAMES, type GameMoment } from '../../content/games'
import { useData } from '../../firebase/store'
import { dogName } from '../../lib/dogName'
import { place } from '../../lib/garden'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { useQuest } from '../today/useQuest'
import { TerrainScene } from '../training/Illustration'

const isMoment = (value: string | null): value is GameMoment => GAME_MOMENTS.some((m) => m.id === value)

/** Les idées de jeux (T-147) : un jeu proposé pour aujourd’hui, puis tous les autres, rangés par moment de la journée. */
export default function Games() {
  const { dog } = useData()
  const today = useToday()
  const { quest } = useQuest()
  const navigate = useNavigate()
  const back = useBack('/apprendre')
  // Le moment choisi reste dans l’adresse : en revenant d’un jeu, on retrouve la même liste.
  const [params, setParams] = useSearchParams()
  const asked = params.get('moment')
  const moment: GameMoment = isMoment(asked) ? asked : 'maison'
  const suggestion = gameOfDay(today, quest.kind === 'repos')

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label="Retour" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+40px)] md:gap-(--gap) md:px-page md:pb-10">
        <Terrain
          scene={<TerrainScene scene={suggestion.scene} className="h-[150px] md:h-[250px] [.texte-grand_&]:hidden" />}
          action={
            <button type="button" onClick={() => navigate(`/jeux/${suggestion.id}`)} className="btn btn-main w-full md:w-auto md:px-8">
              Voir ce jeu
            </button>
          }
        >
          <BigTitle mot={dogName(dog)}>{`Jouer avec ${dogName(dog)}`}</BigTitle>
          <p className="text-[1rem] leading-[1.4] text-body">
            L’idée du jour{'\u00a0'}: <strong className="text-text">{suggestion.name}</strong>, {suggestion.minutes}
            {'\u00a0'}min.
          </p>
        </Terrain>

        <div role="group" aria-label="Choisir un moment" className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3 [.texte-tres-grand_&]:grid-cols-1">
          {GAME_MOMENTS.map((m) => (
            <button key={m.id} type="button" aria-pressed={m.id === moment} onClick={() => setParams({ moment: m.id }, { replace: true })} className={`btn px-2 ${m.id === moment ? 'btn-on' : 'btn-tertiary'}`}>
              {m.name}
            </button>
          ))}
        </div>

        <section aria-label={GAME_MOMENTS.find((m) => m.id === moment)!.name} className="grid items-start gap-4 land:grid-cols-2">
          {halves(GAMES.filter((g) => g.moment === moment)).map((games, i) => (
            <RowCard key={i}>
              {games.map((g) => (
                <Row key={g.id} to={`/jeux/${g.id}`} title={g.name} detail={`${g.minutes}\u00a0min · ${place(g.why)}`} />
              ))}
            </RowCard>
          ))}
        </section>
      </main>
    </div>
  )
}

/** Deux colonnes sur grand écran ; une seule suite, dans le même ordre, sur téléphone. */
const halves = <T,>(items: T[]): T[][] => [items.slice(0, Math.ceil(items.length / 2)), items.slice(Math.ceil(items.length / 2))]
