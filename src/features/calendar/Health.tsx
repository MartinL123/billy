import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarIcon, DocumentIcon, HeartIcon, PawIcon, PlusIcon, StarIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { TabHead } from '../../components/TabBar'
import { useToast } from '../../components/Toast'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { canCheck, healthStatus, isLifeStep, lateCare } from '../../lib/healthScreen'
import { comingLine, dayText, plannedLong } from '../../lib/home'
import type { LastCareType } from '../../lib/lastCare'
import { useToday } from '../../lib/useToday'
import { AddCareSheet } from './AddCareSheet'
import { useToggleDone } from './EventRows'
import { LastCareSheet } from './LastCareSheet'
import { formatKg } from './WeightSheet'

const COMING = 3
/** Les soins qu’on donne soi-même, à la maison. */
const QUICK = ['vermifuge', 'antiparasitaire']
const NOTED = 'C’est noté dans Santé'

/** Santé (T-136, maquettes E-Sante et E-SanteVide) : ce qu’il y a à faire, ce qui vient, son dossier. Jamais de rouge. */
export default function Health() {
  const { dog, events, weights, documents } = useData()
  const today = useToday()
  const readOnly = useReadOnly()
  const toggle = useToggleDone()
  const toast = useToast()
  const [adding, setAdding] = useState(false)
  const [asking, setAsking] = useState<LastCareType>()

  const todo = lateCare(events, today)[0] ?? events.find((e) => !e.done && e.date === today && canCheck(e, today))
  const coming = events
    .filter((e) => !e.done && e.date && e.date >= today && e.id !== todo?.id)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''))
    .slice(0, COMING)
  const weight = weights[0]
  const meals = dog.feeding?.meals.length ?? 0
  const empty = !readOnly && events.every(isLifeStep) && documents.length === 0

  const weightDetail = weight && `${formatKg(weight.kg)}\u00a0kg le ${dayText(weight.date, today)}`
  const mealsDetail = dog.feeding && meals > 0 && `${meals} par jour, ${dog.feeding.gramsPerDay}\u00a0g en tout`

  if (empty)
    return (
      <div className="flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page">
        <TabHead title="Santé">Ses vaccins, ses soins et ses papiers, au même endroit.</TabHead>
        <div className="cols">
          <div className="col">
            <section aria-label="Pour commencer" className="card flex flex-col gap-3.5 p-[18px]">
              <p className="eyebrow">Pour commencer</p>
              <h2 className="title-mission">Gardez son carnet de santé</h2>
              <p className="text-[1rem] leading-[1.4] text-body">Prenez-le en photo{'\u00a0'}: vous l’aurez toujours sur vous chez le vétérinaire.</p>
              <Link to="/document/nouveau" className="btn btn-main min-h-14">
                Ajouter son carnet
              </Link>
            </section>
          </div>
          <div className="col">
            <h2 className="title-section -mb-1">Quand vous voulez</h2>
            <RowCard label="Quand vous voulez">
              <Row icon={<HeartIcon />} tone="soin" title="Son dernier vaccin" detail="Pour prévoir le rappel" onClick={() => setAsking('vaccin')} />
              <Row icon={<HeartIcon />} tone="soin" title="Son dernier vermifuge" detail="Pour prévoir le suivant" onClick={() => setAsking('vermifuge')} />
              <Row icon={<StarIcon />} title="Son poids" detail={weightDetail || 'Pour suivre sa courbe'} to={weight ? '/sante/poids' : '/sante/poids?ajouter=1'} />
              <Row icon={<PawIcon size={22} color="currentColor" />} title="Ses repas" detail={mealsDetail || 'Pour vous rappeler l’heure'} to="/sante/repas" />
            </RowCard>
          </div>
        </div>
        {asking && <LastCareSheet type={asking} onClose={() => setAsking(undefined)} onSaved={() => toast(NOTED)} />}
      </div>
    )

  return (
    <div className="flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page">
      <TabHead
        title="Santé"
        actions={
          !readOnly && (
            <button type="button" onClick={() => setAdding(true)} className="btn btn-tertiary px-6">
              <PlusIcon size={20} />
              Ajouter un soin
            </button>
          )
        }
      >
        {healthStatus(events, today)}
      </TabHead>

      <div className="cols">
        <div className="col">
          {todo?.date && (
            <section aria-label="À faire" className="card flex flex-col gap-3 p-[18px]">
              <p className="eyebrow">À faire</p>
              <h2 className="title-section">{todo.title}</h2>
              <p className="text-[1rem] leading-[1.4] text-body">{plannedLong(todo.date, today)}.{QUICK.includes(todo.type) && ' Une minute suffit.'}</p>
              {!readOnly && (
                <>
                  <button type="button" onClick={() => toggle(todo)} className="btn btn-main min-h-14">
                    C’est fait
                  </button>
                  <Link to={`/evenement/${todo.id}`} className="btn-text min-h-11 self-center px-4">
                    Le décaler
                  </Link>
                </>
              )}
            </section>
          )}
          <h2 className="title-section order-1 -mb-1 md:order-none">Son dossier</h2>
          <div className="order-1 md:order-none">
            <RowCard label="Son dossier">
              {!readOnly && <Row icon={<DocumentIcon />} title="Carnet et documents" detail={documents.length ? `${documents.length} document${documents.length > 1 ? 's' : ''}` : 'Une photo suffit'} to="/sante/documents" />}
              <Row icon={<StarIcon />} title="Poids" detail={weightDetail || 'Pour suivre sa courbe'} to="/sante/poids" />
              <Row icon={<PawIcon size={22} color="currentColor" />} title="Repas" detail={mealsDetail || 'Pour vous rappeler l’heure'} to="/sante/repas" />
            </RowCard>
          </div>
        </div>
        <div className="col">
          <div className="-mb-1 flex items-center justify-between gap-3 md:-my-2">
            <h2 className="title-section">À venir</h2>
            <Link to="/sante/evenements?filtre=tout" className="btn-text min-h-11 px-1">
              Tout voir
            </Link>
          </div>
          {coming.length > 0 ? (
            <RowCard label="À venir">
              {coming.map((e) => (
                // Un visiteur n’ouvre pas la fiche d’un soin (elle se modifie) : il lit la ligne.
                <Row key={e.id} icon={<CalendarIcon />} title={e.title} detail={e.date && comingLine({ date: e.date, ...(e.time ? { time: e.time } : {}) }, today)} {...(readOnly ? {} : { to: `/evenement/${e.id}` })} />
              ))}
            </RowCard>
          ) : (
            <p className="text-[1rem] leading-[1.4] text-body">Rien de prévu pour l’instant.</p>
          )}
          {!readOnly && (
            <button type="button" onClick={() => setAdding(true)} className="btn btn-tertiary order-2 min-h-14 md:hidden">
              <PlusIcon size={20} />
              Ajouter un soin ou un RDV
            </button>
          )}
          <p className="order-2 text-center md:text-left text-[0.8824rem] leading-snug text-balance text-muted">Les dates proposées sont des repères : son vétérinaire a le dernier mot.</p>
        </div>
      </div>

      {adding && <AddCareSheet onClose={() => setAdding(false)} onSaved={() => toast(NOTED)} />}
    </div>
  )
}
