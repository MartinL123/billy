import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FileImage } from '../../components/FileImage'
import { HeartIcon, NoteIcon, PawIcon, PlusIcon, StarIcon, TargetIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { TabHead } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { ofDog } from '../../lib/dogName'
import { likelySlot, openSlots } from '../../lib/home'
import { EMPTY_FILTER, JOURNAL_FILTERS, journalDays, journalFilter, journalRows, type JournalRow } from '../../lib/journalTab'
import { feelingLabel } from '../../lib/moment'
import { notedOutings } from '../../lib/notedOutings'
import { useToday } from '../../lib/useToday'
import { walkBudget } from '../../lib/walkBudget'
import { walkItems } from '../../lib/walkList'
import { sortieName, walkTimes } from '../../lib/walks'
import { NoteSheet } from '../today/NoteSheet'
import { Illustration } from '../training/Illustration'

/** Les lignes montrées d’abord ; les suivantes arrivent quand on approche du bas. */
const PAGE = 30

const ICONS: Record<JournalRow['icon'], { icon: React.ReactNode; tone: 'vert' | 'soin' | 'or' }> = {
  sortie: { icon: <PawIcon size={22} color="currentColor" />, tone: 'vert' },
  souvenir: { icon: <NoteIcon />, tone: 'vert' },
  seance: { icon: <TargetIcon />, tone: 'vert' },
  etape: { icon: <StarIcon />, tone: 'or' },
  sante: { icon: <HeartIcon />, tone: 'soin' },
}

/** Un moment avec une photo : l’image en grand, le titre et le ressenti dessous. */
function PhotoCard({ row }: { row: JournalRow }) {
  const feeling = feelingLabel(row.feeling)
  return (
    <Link to={row.to} state={{ retour: 'Journal' }} className="tap card block overflow-hidden text-text no-underline">
      <FileImage fileId={row.thumb!} alt="" className="h-[190px] w-full" hideMissing />
      <span className="flex items-center gap-3 px-[18px] py-3.5">
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="line-clamp-2 text-[1rem] leading-[1.35] font-bold">{row.title}</span>
          {row.line && row.icon === 'sortie' && <span className="text-[0.8824rem] text-muted">{row.line}</span>}
        </span>
        {feeling && <span className="shrink-0 rounded-full bg-gold-soft px-3 py-1 text-[0.8235rem] font-bold text-gold-ink">{feeling}</span>}
      </span>
    </Link>
  )
}

/** Les lignes d’un jour : celles qui se suivent sans photo partagent un même bloc blanc. */
function DayRows({ rows }: { rows: JournalRow[] }) {
  const blocks: JournalRow[][] = []
  for (const row of rows) {
    const last = blocks[blocks.length - 1]
    if (last && !row.thumb && !last[0]!.thumb) last.push(row)
    else blocks.push([row])
  }
  return blocks.map((block) =>
    block[0]!.thumb ? (
      <PhotoCard key={block[0]!.key} row={block[0]!} />
    ) : (
      <RowCard key={block[0]!.key}>
        {block.map((row) => (
          <Row key={row.key} {...ICONS[row.icon]} title={row.title} detail={row.line || feelingLabel(row.feeling)} to={row.to} back="Journal" />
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
  const more = useRef<HTMLDivElement>(null)

  const rows = useMemo(
    () => journalRows({ walks: walkItems(entries), outings: notedOutings(walks, entries, walkTimes(dog.walkTimes)), entries, events, weights, xpLog, progress: bossProgress }).filter((r) => r.date <= today),
    [entries, walks, dog.walkTimes, events, weights, xpLog, bossProgress, today],
  )
  const { days, total } = useMemo(() => journalDays(rows, filter, today, count), [rows, filter, today, count])

  useEffect(() => setCount(PAGE), [filter])
  useEffect(() => {
    const el = more.current
    if (!el || count >= total) return
    const observer = new IntersectionObserver((seen) => seen.some((s) => s.isIntersecting) && setCount((c) => c + PAGE), { rootMargin: '600px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [count, total])

  const addOuting = () => (openSlots(walks, today).length ? setAdding(true) : toast('Ses sorties d’hier et d’aujourd’hui sont toutes notées.'))
  const sheet = adding && <OutingChooser onClose={() => setAdding(false)} />

  if (rows.length === 0)
    return (
      <div className="flex flex-col gap-4 px-5">
        <TabHead title={`Le journal ${ofDog(dog)}`}>Tout ce que vous vivez ensemble se range ici.</TabHead>
        <section className="card flex flex-col gap-3.5 p-[18px] text-center">
          <Illustration scene="flair" className="h-[190px] bg-bg [.texte-grand_&]:hidden" />
          <h2 className="title-mission">Son histoire commence ici</h2>
          <p className="text-[1rem] leading-[1.4] text-balance text-body">{readOnly ? 'Rien n’est encore noté.' : 'Une photo ou quelques mots suffisent. Vous les retrouverez toujours ici.'}</p>
          {!readOnly && (
            <>
              <Link to="/noter" className="btn btn-main min-h-14">
                Noter un souvenir
              </Link>
              <button type="button" onClick={addOuting} className="btn-text min-h-12 self-center px-4">
                Noter une sortie
              </button>
            </>
          )}
        </section>
        {sheet}
      </div>
    )

  return (
    <div className="flex flex-col gap-4 px-5">
      <TabHead title={`Le journal ${ofDog(dog)}`}>Ses sorties, ses souvenirs et ses progrès, jour après jour.</TabHead>

      {!readOnly && (
        <div className="grid grid-cols-2 gap-2.5">
          <Link to="/noter" className="btn btn-main px-2.5">
            <PlusIcon size={20} />
            Un souvenir
          </Link>
          <button type="button" onClick={addOuting} className="btn btn-secondary px-2.5 text-primary-dark">
            <PlusIcon size={20} />
            Une sortie
          </button>
        </div>
      )}

      <div role="group" aria-label="Filtrer le journal" className="scroll-row -mx-5 flex gap-2 px-5">
        {JOURNAL_FILTERS.map((f) => (
          <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => setParams(f.id === 'tout' ? {} : { voir: f.id }, { replace: true })} className={`chip px-4 text-[0.9412rem] ${filter === f.id ? 'chip-on' : ''}`}>
            {f.label}
          </button>
        ))}
      </div>

      {days.length === 0 && <p className="text-[1rem] leading-[1.4] text-body">{EMPTY_FILTER[filter]}</p>}
      {days.map((day) => (
        <section key={day.date} aria-label={day.label} className="flex flex-col gap-2.5">
          <h2 className="text-[1rem] font-bold text-body">{day.label}</h2>
          <DayRows rows={day.rows} />
        </section>
      ))}
      {count < total && <div ref={more} aria-hidden="true" className="h-px" />}
      {sheet}
    </div>
  )
}
