import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FileImage } from '../../components/FileImage'
import { HeartIcon, NoteIcon, PawIcon, PhotoIcon, PlusIcon, StarIcon, TargetIcon } from '../../components/Icons'
import { RoundIcon, Row, RowCard } from '../../components/Rows'
import { TabHead } from '../../components/TabBar'
import { BigTitle, Terrain } from '../../components/Terrain'
import { useToast } from '../../components/Toast'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { dogName, ofDog } from '../../lib/dogName'
import { likelySlot, openSlots } from '../../lib/home'
import { EMPTY_FILTER, JOURNAL_FILTERS, journalDays, journalFilter, journalRows, type JournalRow } from '../../lib/journalTab'
import { feelingLabel } from '../../lib/moment'
import { monthName, monthStory, monthTeaser, monthToOffer, storyMonths, weekOutside } from '../../lib/monthStory'
import { notedOutings } from '../../lib/notedOutings'
import { useToday } from '../../lib/useToday'
import { walkBudget } from '../../lib/walkBudget'
import { walkItems } from '../../lib/walkList'
import { sortieName, walkTimes } from '../../lib/walks'
import { LAND, useMedia } from '../../lib/useMedia'
import { NoteSheet } from '../today/NoteSheet'
import { TerrainScene } from '../training/Illustration'
import { Opened } from './Opened'

/** Les lignes montrées d’abord ; les suivantes arrivent quand on approche du bas. */
const PAGE = 30

const ICONS: Record<JournalRow['icon'], { icon: React.ReactNode; tone: 'vert' | 'soin' | 'or' }> = {
  sortie: { icon: <PawIcon size={22} color="currentColor" />, tone: 'vert' },
  souvenir: { icon: <NoteIcon />, tone: 'vert' },
  seance: { icon: <TargetIcon />, tone: 'vert' },
  etape: { icon: <StarIcon />, tone: 'or' },
  sante: { icon: <HeartIcon />, tone: 'soin' },
}

/** Journal vide, à partir de l’iPad : ce qui s’y rangera. */
const PROMISES: { icon: React.ReactNode; tone: 'vert' | 'or'; title: string; text: string }[] = [
  { icon: <NoteIcon />, tone: 'vert', title: 'Vos souvenirs', text: 'Une photo, un mot, et c’est gardé.' },
  { icon: <PawIcon size={22} color="currentColor" />, tone: 'vert', title: 'Ses sorties', text: 'Le matin, le midi, le soir.' },
  { icon: <StarIcon />, tone: 'or', title: 'Ses progrès', text: 'Chaque étape acquise se range ici.' },
]

/** Grand écran : le moment ouvert à droite, et l’adresse qui en ouvre un autre. */
interface Beside {
  key?: string
  link: (row: JournalRow) => string
}

/** Un souvenir ou une sortie s’ouvre à côté de la liste ; un soin, une pesée ou une étape gardent leur écran. */
const opensBeside = (row: JournalRow) => row.to.startsWith('/souvenir/') || row.to.startsWith('/sortie/')

/** Un moment avec une photo : l’image en grand, le titre et le ressenti dessous. */
function PhotoCard({ row, beside }: { row: JournalRow; beside?: Beside }) {
  const feeling = feelingLabel(row.feeling)
  return (
    <Link to={beside ? beside.link(row) : row.to} replace={Boolean(beside)} aria-current={beside?.key === row.key || undefined} state={{ retour: 'Journal' }} className={`tap card block overflow-hidden text-text no-underline ${beside?.key === row.key ? 'ring-2 ring-primary' : ''}`}>
      <FileImage fileId={row.thumb!} alt="" className="h-[190px] w-full" hideMissing />
      <span className="flex items-center gap-3 px-[18px] py-3.5">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="line-clamp-2 text-size-large leading-[1.35] font-bold">{row.title}</span>
          {row.line && row.icon === 'sortie' && <span className="text-size-medium text-discret">{row.line}</span>}
        </span>
        {feeling && <span className="shrink-0 rounded-full bg-gold-soft px-3 py-1 text-size-small font-bold text-gold-ink">{feeling}</span>}
      </span>
    </Link>
  )
}

/** Les lignes d’un jour : celles qui se suivent sans photo partagent un même bloc blanc. */
function DayRows({ rows, beside }: { rows: JournalRow[]; beside?: Beside }) {
  const blocks: JournalRow[][] = []
  for (const row of rows) {
    const last = blocks[blocks.length - 1]
    if (last && !row.thumb && !last[0]!.thumb) last.push(row)
    else blocks.push([row])
  }
  return blocks.map((block) =>
    block[0]!.thumb ? (
      <PhotoCard key={block[0]!.key} row={block[0]!} beside={beside} />
    ) : (
      <RowCard key={block[0]!.key}>
        {block.map((row) => (
          <Row key={row.key} {...ICONS[row.icon]} title={row.title} detail={row.line || feelingLabel(row.feeling)} {...(beside && opensBeside(row) ? { to: beside.link(row), current: beside.key === row.key } : { to: row.to })} back="Journal" />
        ))}
      </RowCard>
    ),
  )
}

/** « Une sortie » : laquelle (aujourd’hui ou hier), puis combien de temps. */
function OutingChooser({ onClose }: { onClose: () => void }) {
  const { dog, walks } = useData()
  const today = useToday()
  const times = walkTimes(dog.walkTimes)
  const [open] = useState(() => openSlots(walks, today))
  const [index, setIndex] = useState(() => likelySlot(open, today, times, new Date().toTimeString().slice(0, 5)))
  const picked = open[index]!
  const advised = walkBudget({ birthDate: dog.birthDate, today, walks: [], walksLeft: 3 })?.perWalk
  return (
    <NoteSheet walk={{ date: picked.date, slot: picked.slot, time: times[picked.slot], name: sortieName(times[picked.slot]), ...(advised ? { advised } : {}) }} onClose={onClose}>
      <div role="radiogroup" aria-label="Quelle sortie ?" className="scroll-row -mx-5 flex gap-2 px-5">
        {open.map((o, i) => (
          <button key={`${o.date}:${o.slot}`} type="button" role="radio" aria-checked={i === index} onClick={() => setIndex(i)} className={`chip ${i === index ? 'chip-on' : ''}`}>
            {o.label}
          </button>
        ))}
      </div>
    </NoteSheet>
  )
}

/** Le Journal (T-136, maquettes E-Journal et E-JournalVide) : tout ce qu’il a vécu, jour après jour, sans carte. */
export default function Journal() {
  const { dog, entries, walks, events, weights, xpLog, bossProgress } = useData()
  const readOnly = useReadOnly()
  const today = useToday()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const filter = journalFilter(params.get('voir'))
  const [count, setCount] = useState(PAGE)
  const [adding, setAdding] = useState(false)
  const wide = useMedia(LAND)
  const more = useRef<HTMLDivElement>(null)

  const routes = useMemo(() => walkItems(entries), [entries])
  const outings = useMemo(() => notedOutings(walks, entries, walkTimes(dog.walkTimes)), [walks, entries, dog.walkTimes])
  const rows = useMemo(
    () => journalRows({ walks: routes, outings, entries, events, weights, xpLog, progress: bossProgress }).filter((r) => r.date <= today),
    [routes, outings, entries, events, weights, xpLog, bossProgress, today],
  )
  const week = useMemo(() => weekOutside(routes, outings, today), [routes, outings, today])
  const story = useMemo(() => {
    const month = monthToOffer(storyMonths(rows, today), today)
    return month ? monthStory({ rows, walks: routes, outings, weights, entries }, month) : undefined
  }, [rows, routes, outings, weights, entries, today])
  const { days, total } = useMemo(() => journalDays(rows, filter, today, count), [rows, filter, today, count])

  useEffect(() => setCount(PAGE), [filter])
  useEffect(() => {
    const el = more.current
    if (!el || count >= total) return
    const observer = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && setCount((c) => c + PAGE), { rootMargin: '600px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [count, total])

  // iPad couché et ordinateur : le moment choisi, sinon le premier de la liste, reste ouvert à droite.
  const shown = days.flatMap((d) => d.rows).filter(opensBeside)
  const opened = wide ? (shown.find((r) => r.key === params.get('ouvert')) ?? shown[0]) : undefined
  const beside: Beside | undefined = opened && { key: opened.key, link: (row) => `/journal?${new URLSearchParams({ ...(filter === 'tout' ? {} : { voir: filter }), ouvert: row.key })}` }

  const addOuting = () => (openSlots(walks, today).length ? setAdding(true) : toast('Ses sorties d’hier et d’aujourd’hui sont toutes notées.'))
  const sheet = adding && <OutingChooser onClose={() => setAdding(false)} />

  if (rows.length === 0)
    return (
      <div className="flex flex-col gap-5 px-5 md:gap-(--gap) md:px-page">
        <Terrain
          scene={<TerrainScene scene="flair" className="h-[min(200px,24dvh)] md:h-[280px] land:h-[300px] [@media(max-height:640px)]:hidden [.texte-grand_&]:hidden" />}
          action={
            !readOnly && (
              <>
                <Link to="/noter" className="btn btn-main md:px-8">
                  Noter un souvenir
                </Link>
                <button type="button" onClick={addOuting} className="btn btn-blanc min-h-14 md:px-8">
                  Noter une sortie
                </button>
              </>
            )
          }
        >
          <p className="eyebrow">Le journal {ofDog(dog)}</p>
          <BigTitle mot="commence ici">Son histoire commence ici</BigTitle>
          <p className="text-size-large leading-[1.4] text-body">{readOnly ? 'Rien n’est encore noté.' : 'Une photo ou quelques mots suffisent. Vous les retrouverez toujours ici.'}</p>
        </Terrain>
        <ul className="m-0 hidden list-none grid-cols-3 gap-(--gap) p-0 md:grid">
          {PROMISES.map(({ icon, tone, title, text }) => (
            <li key={title} className="card flex flex-col gap-2 p-5">
              <RoundIcon tone={tone}>{icon}</RoundIcon>
              <h2 className="title-section">{title}</h2>
              <p className="text-size-large leading-[1.4] text-body">{text}</p>
            </li>
          ))}
        </ul>
        {sheet}
      </div>
    )

  return (
    <div className="flex flex-col gap-5 px-5 md:gap-(--gap) md:px-page">
      <TabHead
        title={`Le journal ${ofDog(dog)}`}
        mot={dog.name}
        actions={
          !readOnly && (
            <>
              <Link to="/noter" className="btn btn-main px-3 md:order-1 md:px-6">
                <PlusIcon size={20} />
                Un souvenir
              </Link>
              <button type="button" onClick={addOuting} className="btn btn-blanc px-3 md:px-6">
                <PlusIcon size={20} />
                Une sortie
              </button>
            </>
          )
        }
      >
        Ses sorties, ses souvenirs et ses progrès, jour après jour.
      </TabHead>

      {/* T-143 : sa semaine en un seul chiffre, et son mois à revoir. */}
      <section aria-label="En bref" className="card flex flex-col px-[18px] py-1 md:flex-row md:items-center md:gap-(--gap) md:py-2">
        {week && (
          <p className="flex flex-1 flex-wrap items-baseline gap-x-2 py-3">
            <span className="font-display text-size-figure leading-[1.1] font-bold whitespace-nowrap">{week.time}</span>
            <span className="text-size-large leading-[1.35] text-body">{week.label}</span>
            <span className="w-full text-size-medium leading-[1.35] text-discret">{week.detail}</span>
          </p>
        )}
        {story && (
          <div className={`flex-1 ${week ? 'border-0 border-t border-solid border-divider md:border-t-0' : ''}`}>
            <Row icon={<PhotoIcon size={22} />} title={`${monthName(story.month, today)} avec ${dogName(dog)}`} detail={monthTeaser(story)} to={`/journal/mois/${story.month}`} back="Journal" />
          </div>
        )}
      </section>

      <div role="group" aria-label="Filtrer le journal" className="scroll-row -mx-5 flex gap-2 px-5 md:mx-0 md:px-0">
        {JOURNAL_FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setParams(f.id === 'tout' ? {} : { voir: f.id }, { replace: true })} className={`chip px-4 text-size-medium ${filter === f.id ? 'chip-on' : ''}`}>
            {f.label}
          </button>
        ))}
      </div>

      {days.length === 0 && <p className="text-size-large leading-[1.4] text-body">{EMPTY_FILTER[filter]}</p>}
      {/* Téléphone : une colonne. iPad debout : deux colonnes de jours. Ensuite : la liste, et le moment ouvert à droite. */}
      <div className={opened ? 'grid grid-cols-[5fr_6fr] items-start gap-(--gap)' : 'contents'}>
        <div className="contents md:block md:columns-2 md:gap-(--gap) land:columns-1">
          {days.map((day) => (
            <section key={day.date} aria-label={day.label} className="fil bloc-entre flex flex-col gap-2.5 md:mb-(--gap) md:break-inside-avoid">
              <h2 className="text-size-large font-bold text-body">{day.label}</h2>
              <DayRows rows={day.rows} beside={beside} />
            </section>
          ))}
          {count < total && <div ref={more} aria-hidden="true" className="h-px" />}
        </div>
        {opened && (
          <div className="sticky top-8 max-h-[calc(100dvh-64px)] overflow-y-auto rounded-card">
            <Opened key={opened.key} row={opened} />
          </div>
        )}
      </div>
      {sheet}
    </div>
  )
}
