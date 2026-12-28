import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { CloudCheckIcon, CloudPendingIcon } from '../../components/Icons'
import { accountQuota, setUsage, storageUsed } from '../../firebase/files'
import { useData } from '../../firebase/store'
import { useBack } from '../../lib/useBack'
import { usageLabel, usageLevel } from '../../lib/usage'
import { useReadOnly } from '../../firebase/viewer'
import { useToday } from '../../lib/useToday'
import { Meals } from '../today/Meals'
import { FamilySection } from '../visitor/Family'
import { ExportButton } from './ExportButton'
import { WalkSettings } from './WalkSettings'

function ProfileScreen({ title, children }: { title: string; children: ReactNode }) {
  const back = useBack('/profil')
  return (
    <div className="mx-auto min-h-dvh max-w-page">
      <header className="screen-bar flex items-center px-5 md:px-page">
        <BackLink label="Profil" onClick={back} />
      </header>
      <main className="flex flex-col gap-5 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+40px)] md:px-page md:pb-10">
        <Terrain>
          <h1 className="title-screen">{title}</h1>
        </Terrain>
        {children}
      </main>
    </div>
  )
}

/** Profil › « Ses repas et ses sorties » (T-136) : la ration, les heures des repas, celles des trois sorties. */
export function DailyLife() {
  const { dog } = useData()
  const today = useToday()
  const fed = dog.feeding && dog.feeding.meals.length > 0
  return (
    <ProfileScreen title="Ses repas et ses sorties">
      <div className="cols">
        <div className="col">
      {fed && <Meals dogName={dog.name} feeding={dog.feeding!} today={today} />}
      <Link to="/questionnaire?etape=repas" className="btn btn-tertiary">
        {fed ? 'Modifier ses repas' : 'Indiquer ses repas'}
      </Link>
        </div>
        <div className="col">
          <WalkSettings />
        </div>
      </div>
    </ProfileScreen>
  )
}

/** Profil › « Partager avec un proche ». */
export function ShareWith() {
  return (
    <ProfileScreen title="Partager avec un proche">
      <div className="flex flex-col gap-5 md:max-w-[620px]">
        <FamilySection />
      </div>
    </ProfileScreen>
  )
}

/** Dans « Vos données et vous », depuis le profil : ce qui est envoyé, la place prise, l’export. Rien chez un visiteur. */
export function DataAccount() {
  const { documents, usage, pendingCount, online } = useData()
  const readOnly = useReadOnly()
  const [used, setUsed] = useState<number>()

  useEffect(() => {
    if (!online || readOnly) return
    let alive = true
    storageUsed()
      .then((bytes) => {
        if (!alive) return
        setUsed(bytes)
        // Une fois par ouverture : le compteur du compte repart de ce qui est vraiment enregistré.
        if (bytes !== usage) setUsage(bytes)
      })
      .catch(() => undefined)
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [online, documents.length])

  if (readOnly) return null
  const space = used ?? usage
  const quota = accountQuota()
  const ok = usageLevel(space, quota) === 'ok'
  return (
    <section className="flex flex-col gap-3">
      <h2 className="title-section">Votre espace</h2>
      <div className="card flex flex-col gap-3 p-[18px]">
        <p role="status" className={`flex items-center gap-2.5 text-[0.9412rem] font-semibold ${pendingCount ? 'text-info' : 'text-primary'}`}>
          {pendingCount ? <CloudPendingIcon size={20} className="shrink-0" /> : <CloudCheckIcon size={20} className="shrink-0" />}
          {pendingCount ? (pendingCount > 1 ? `${pendingCount} éléments en attente d’envoi` : '1 élément en attente d’envoi') : 'Tout est enregistré'}
        </p>
        <p className="text-[0.9412rem] font-semibold">{usageLabel(space, quota)}</p>
        <div className="h-2.5 overflow-hidden rounded-full bg-placeholder" role="img" aria-label={usageLabel(space, quota)}>
          <div className={`h-full rounded-full ${ok ? 'bg-primary' : 'bg-milestone'}`} style={{ width: `${Math.min(100, Math.max(2, (space / quota) * 100))}%` }} />
        </div>
      </div>
      {/* T-065 : dates, durées, sources et compteurs, sans lieux ni textes ; le fichier reste sur l’appareil. */}
      <ExportButton />
    </section>
  )
}
