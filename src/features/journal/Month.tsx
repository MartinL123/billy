import { useMemo } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { FileImage } from '../../components/FileImage'
import { HeartIcon, NoteIcon, PawIcon, StarIcon, TargetIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { Terrain } from '../../components/Terrain'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { formatAgeShort } from '../../lib/age'
import { isValidISO } from '../../lib/dates'
import { dogName, ofDog } from '../../lib/dogName'
import { journalRows, minutesLabel } from '../../lib/journalTab'
import { isMonth, monthEnd, monthFacts, monthName, monthStory, spread, storyMonths, weightLine } from '../../lib/monthStory'
import { notedOutings } from '../../lib/notedOutings'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { walkItems } from '../../lib/walkList'
import { walkTimes } from '../../lib/walks'
import { drawMonth } from './monthImage'
import { ShareCard } from './ShareCard'

/** Les photos montrées sous la carte ; les autres restent dans le Journal. */
const PHOTOS = 12

/** « Décembre avec Billy » (T-143, T-047) : le mois en une image à garder ou à envoyer, puis ce qu’il contient. */
export default function Month() {
  const { month } = useParams()
  const { dog, entries, walks, events, weights, xpLog, bossProgress } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  const back = useBack('/journal')

  const { months, input } = useMemo(() => {
    const routes = walkItems(entries)
    const outings = notedOutings(walks, entries, walkTimes(dog.walkTimes))
    const rows = journalRows({ walks: routes, outings, entries, events, weights, xpLog, progress: bossProgress }).filter((r) => r.date <= today)
    return { months: storyMonths(rows, today), input: { rows, walks: routes, outings, weights, entries } }
  }, [entries, walks, dog.walkTimes, events, weights, xpLog, bossProgress, today])
  const story = useMemo(() => (isMonth(month) ? monthStory(input, month) : undefined), [input, month])

  const at = months.indexOf(month ?? '')
  if (!story || at < 0) return <Navigate to="/journal" replace />

  const title = `${monthName(story.month, today)} avec ${dogName(dog)}`
  const facts = monthFacts(story)
  const age = isValidISO(dog.birthDate) ? formatAgeShort(dog.birthDate, monthEnd(story.month, today)) : ''
  const picked = spread(story.photos, 4).map((p) => p.fileId)
  const older = months[at + 1]
  const newer = months[at - 1]

  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-4 md:px-page">
        <BackLink label="Journal" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-2 pb-[calc(env(safe-area-inset-bottom)+28px)] md:gap-(--gap) md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen [overflow-wrap:anywhere]">{title}</h1>
          {age && <p className="mt-1 text-[1rem] leading-[1.4] text-body">À {age}</p>}
        </Terrain>

        {/* Un proche invité regarde ; il ne partage pas à la place du maître. */}
        {!readOnly && facts.length + picked.length > 0 && (
          <ShareCard
            key={[story.month, ...picked, ...facts].join()}
            draw={() => drawMonth({ photoFileIds: picked, title, facts, ageLine: age ? `À ${age}` : '' })}
            alt={`Image du mois\u00a0: ${[title, ...facts].join(', ')}`}
            fileName={`flair-${story.month}.jpg`}
          />
        )}

        <div className="cols">
          <section aria-labelledby="en-chiffres" className="col">
            <h2 id="en-chiffres" className="title-section">
              Ce mois-là
            </h2>
            <RowCard>
              {story.minutes > 0 && <Row icon={<PawIcon size={22} color="currentColor" />} title={`${minutesLabel(story.minutes)} dehors`} detail={story.outings > 1 ? `En ${story.outings} sorties` : 'En une sortie'} />}
              {story.steps.length > 0 && <Row icon={<StarIcon />} tone="or" title={story.steps.length > 1 ? `${story.steps.length} étapes acquises` : 'Une étape acquise'} detail={story.steps.slice(0, 3).join('. ')} />}
              {story.sessions > 0 && <Row icon={<TargetIcon />} title={story.sessions > 1 ? `${story.sessions} séances` : 'Une séance'} />}
              {story.souvenirs > 0 && <Row icon={<NoteIcon />} title={story.souvenirs > 1 ? `${story.souvenirs} souvenirs` : 'Un souvenir'} />}
              {story.weight && <Row icon={<HeartIcon />} tone="soin" title={weightLine(story.weight)} detail="Son poids" to="/sante/poids" back={monthName(story.month, today)} />}
              {!story.minutes && !story.steps.length && !story.sessions && !story.souvenirs && !story.weight && <Row icon={<HeartIcon />} tone="soin" title="Des soins à jour" detail="Rien d’autre de noté" />}
            </RowCard>
          </section>
          {story.photos.length > 0 && (
            <section aria-labelledby="ses-photos" className="col">
              <h2 id="ses-photos" className="title-section">
                Les photos {ofDog(dog)}
              </h2>
              <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0">
                {spread(story.photos, PHOTOS).map((p, i) => (
                  <li key={p.entryId}>
                    <Link to={`/souvenir/${encodeURIComponent(p.entryId)}`} state={{ retour: monthName(story.month, today) }} aria-label={`Ouvrir le souvenir ${i + 1}`} className="tap block overflow-hidden rounded-field">
                      <FileImage fileId={p.thumbFileId} alt="" className="aspect-square w-full" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {(older || newer) && (
          <nav aria-label="Autres mois" className="flex justify-between gap-3">
            {older ? (
              <Link to={`/journal/mois/${older}`} replace className="btn btn-tertiary min-h-11 px-4">
                {monthName(older, today)}
              </Link>
            ) : (
              <span />
            )}
            {newer && (
              <Link to={`/journal/mois/${newer}`} replace className="btn btn-tertiary min-h-11 px-4">
                {monthName(newer, today)}
              </Link>
            )}
          </nav>
        )}
      </main>
    </div>
  )
}
