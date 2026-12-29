import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DocumentIcon, HeartIcon, PawIcon, PlusIcon, StarIcon } from '../../components/Icons'
import { Row, RowCard } from '../../components/Rows'
import { TabHead } from '../../components/TabBar'
import { BigTitle, Terrain } from '../../components/Terrain'
import { useToast } from '../../components/Toast'
import { useData } from '../../firebase/store'
import { useReadOnly } from '../../firebase/viewer'
import { canCheck, healthStatus, isLifeStep, lateCare } from '../../lib/healthScreen'
import { comingShort, dayText, plannedLong } from '../../lib/home'
import type { LastCareType } from '../../lib/lastCare'
import { dateTile } from '../../lib/healthScreen'
import { useToday } from '../../lib/useToday'
import { TerrainScene } from '../training/Illustration'
import { AddCareSheet } from './AddCareSheet'
import { useToggleDone } from './EventRows'
import { LastCareSheet } from './LastCareSheet'
import { formatKg } from './WeightSheet'

const COMING = 3
/** Les soins qu’on donne soi-même, à la maison. */
const QUICK = ['vermifuge', 'antiparasitaire']
const NOTED = 'C’est noté dans Santé'

/** Le jour et le mois d’un soin à venir, sur une tuile de la couleur de Santé. */
function DateTile({ date }: { date: string }) {
  const [day, month] = dateTile(date)
  return (
    <span className="flex size-14 shrink-0 flex-col items-center justify-center rounded-[16px] bg-terrain leading-none">
      <span className="font-display text-[1.4118rem] font-bold">{day}</span>
      <span className="mt-0.5 text-size-caption font-bold">{month}</span>
    </span>
  )
}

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
  const mealsDetail = dog.feeding && meals > 0 && `${meals} par jour${dog.feeding.gramsPerDay ? `, ${dog.feeding.gramsPerDay}\u00a0g en tout` : ''}`

  if (empty)
    return (
      <div className="flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page">
        <Terrain
          scene={<TerrainScene scene="manipulations" className="h-[300px] [.texte-grand_&]:hidden" />}
          sceneDes="land"
          action={
            <Link to="/document/nouveau" className="btn btn-main px-8">
              Ajouter son carnet
            </Link>
          }
        >
          <p className="eyebrow">Santé · pour commencer</p>
          <BigTitle mot="carnet">Gardez son carnet de santé</BigTitle>
          <p className="text-size-large leading-[1.4] text-body">Prenez-le en photo{'\u00a0'}: vous l’aurez toujours sur vous chez le vétérinaire.</p>
        </Terrain>
        <div className="flex flex-col gap-4 md:max-w-[620px]">
            <h2 className="title-section -mb-1">Quand vous voulez</h2>
            <RowCard label="Quand vous voulez">
              <Row icon={<HeartIcon />} tone="soin" title="Son dernier vaccin" detail="Pour prévoir le rappel" onClick={() => setAsking('vaccin')} />
              <Row icon={<HeartIcon />} tone="soin" title="Son dernier vermifuge" detail="Pour prévoir le suivant" onClick={() => setAsking('vermifuge')} />
              <Row icon={<StarIcon />} title="Son poids" detail={weightDetail || 'Pour suivre sa courbe'} to={weight ? '/sante/poids' : '/sante/poids?ajouter=1'} />
              <Row icon={<PawIcon size={22} color="currentColor" />} title="Ses repas" detail={mealsDetail || 'Pour vous rappeler l’heure'} to="/sante/repas" />
            </RowCard>
        </div>
        {asking && <LastCareSheet type={asking} onClose={() => setAsking(undefined)} onSaved={() => toast(NOTED)} />}
      </div>
    )

  return (
    <div className="flex flex-col gap-4 px-5 md:gap-(--gap) md:px-page">
      {todo?.date ? (
        <Terrain
          scene={<TerrainScene scene="manipulations" className="h-[min(190px,23dvh)] md:h-[280px] [@media(max-height:640px)]:hidden [.texte-grand_&]:hidden" />}
          action={
            !readOnly && (
              <>
                <button type="button" onClick={() => toggle(todo)} className="btn btn-main md:min-w-44">
                  C’est fait
                </button>
                <Link to={`/evenement/${todo.id}`} className="btn-text min-h-11 self-center px-4">
                  Le décaler
                </Link>
              </>
            )
          }
        >
          <p className="eyebrow">Santé · une chose à faire</p>
          <BigTitle>{todo.title}</BigTitle>
          <p className="text-size-large leading-[1.4] text-body">
            {plannedLong(todo.date, today)}.{QUICK.includes(todo.type) && ' Une minute suffit.'}
          </p>
        </Terrain>
      ) : (
        <TabHead title="Santé">{healthStatus(events, today)}</TabHead>
      )}

      <div className="cols">
        <div className="col md:order-1">
          <h2 className="title-section order-1 -mb-1 md:order-none md:flex md:min-h-11 md:items-center">Son dossier</h2>
          <div className="order-1 md:order-none">
            <RowCard label="Son dossier">
              {!readOnly && <Row icon={<DocumentIcon />} title="Carnet et documents" detail={documents.length ? `${documents.length} document${documents.length > 1 ? 's' : ''}` : 'Une photo suffit'} to="/sante/documents" />}
              <Row icon={<StarIcon />} title="Poids" detail={weightDetail || 'Pour suivre sa courbe'} to="/sante/poids" />
              <Row icon={<PawIcon size={22} color="currentColor" />} title="Repas" detail={mealsDetail || 'Pour vous rappeler l’heure'} to="/sante/repas" />
            </RowCard>
          </div>
          {!readOnly && (
            <button type="button" onClick={() => setAdding(true)} className="btn btn-tertiary order-2 min-h-14">
              <PlusIcon size={20} />
              Ajouter un soin ou un RDV
            </button>
          )}
          <p className="order-2 text-center md:text-left text-size-regular leading-snug text-balance text-discret">Les dates proposées sont des repères : son vétérinaire a le dernier mot.</p>
        </div>
        <div className="col">
          <div className="-mb-1 flex items-center justify-between gap-3">
            <h2 className="title-section">À venir</h2>
            <Link to="/sante/evenements?filtre=tout" className="btn-text min-h-11 px-1">
              Tout voir
            </Link>
          </div>
          {coming.length > 0 ? (
            <RowCard label="À venir">
              {coming.map((e) => (
                // Un visiteur n’ouvre pas la fiche d’un soin (elle se modifie) : il lit la ligne.
                <Row key={e.id} lead={<DateTile date={e.date} />} title={e.title} detail={e.date && comingShort({ date: e.date, ...(e.time ? { time: e.time } : {}) }, today)} {...(readOnly ? {} : { to: `/evenement/${e.id}` })} />
              ))}
            </RowCard>
          ) : (
            <p className="text-size-large leading-[1.4] text-body">Rien de prévu pour l’instant.</p>
          )}
        </div>
      </div>

      {adding && <AddCareSheet onClose={() => setAdding(false)} onSaved={() => toast(NOTED)} />}
    </div>
  )
}
