import { useState } from 'react'
import { Link } from 'react-router-dom'
import { APP_NAME } from '../../appName'
import { BackLink } from '../../components/BackLink'
import { Terrain } from '../../components/Terrain'
import { DangerButton } from '../../components/Buttons'
import { CalendarIcon, HeartIcon, InfoIcon, LockIcon, MoonIcon, NoteIcon, PawIcon, PhoneIcon, ShareIcon } from '../../components/Icons'
import { Pending } from '../../components/Pending'
import { Row, RowCard } from '../../components/Rows'
import { ConfirmSheet, Sheet } from '../../components/Sheet'
import { DEMO, WALK_MAP } from '../../features'
import { auth } from '../../firebase/app'
import { authErrorMessage, confirmPassword, deleteAccount, logOut } from '../../firebase/auth'
import { leavePack } from '../../firebase/community'
import { eraseUserData, setClosingAccount } from '../../firebase/erase'
import { accountQuota } from '../../firebase/files'
import { stopPushHere } from '../../firebase/push'
import { useData } from '../../firebase/store'
import type { Contact } from '../../firebase/types'
import { useReadOnly } from '../../firebase/viewer'
import { formatAgeShort } from '../../lib/age'
import { formatLong, isValidISO } from '../../lib/dates'
import { place } from '../../lib/garden'
import { ofName } from '../../lib/gender'
import { questionnaireStatus, reactionsFromFears, statusLabel, worryPills } from '../../lib/questionnaire'
import { ALMOST_FULL_MESSAGE, FULL_MESSAGE, usageLevel } from '../../lib/usage'
import { useBack } from '../../lib/useBack'
import { useToday } from '../../lib/useToday'
import { versionLabel } from '../../lib/version'
import { isNative } from '../../native'
import { isStandalone } from '../account/Install'
import { ConfirmEmail } from '../account/ConfirmEmail'
import { PasswordSheet } from '../account/PasswordSheet'
import { AutoWalkSetting } from '../autowalk/AutoWalk'
import { WatchOptIn } from '../balades/WatchOptIn'
import { ProchesSection } from '../live/Proches'
import { NotificationSettings } from '../notifications/NotificationSettings'
import { DogPhoto } from '../shop/DogPhoto'
import { DemoAccount } from '../visitor/DemoBanner'
import { VisitorAccount } from '../visitor/Family'
import { ProfileEdit } from './ProfileEdit'
import { WalkPhotosSetting } from './WalkPhotosSetting'

/** Un contact : son nom, son rôle, et « Appeler » si un numéro est enregistré (sinon « Ajouter »). */
function ContactRow({ role, contact, action }: { role: string; contact?: Contact; action: string }) {
  const readOnly = useReadOnly()
  const phone = contact?.phone.replace(/[^\d+]/g, '')
  const known = contact?.name || contact?.phone
  return (
    <Row
      icon={<PhoneIcon />}
      title={known || role}
      detail={known ? role : 'Pas encore renseigné'}
      action={
        phone ? (
          <a href={`tel:${phone}`} aria-label={`Appeler ${action}`} className="btn btn-secondary min-h-11 shrink-0 px-4 text-size-medium text-primary-dark no-underline">
            Appeler
          </a>
        ) : readOnly ? (
          <span />
        ) : (
          <Link to="/profil/modifier" aria-label={`Ajouter ${action}`} className="btn-text min-h-11 shrink-0 px-2">
            Ajouter
          </Link>
        )
      }
    />
  )
}

/**
 * Supprimer le compte : un panneau dans l’app, jamais de fenêtre système. Il faut retaper son mot de passe.
 * D’abord toutes les données sous users/{uid}/…, puis le compte.
 */
function DeleteAccountSheet({ dogName, online, onClose }: { dogName: string; online: boolean; onClose: () => void }) {
  const [password, setPassword] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const erase = async () => {
    if (busy) return
    if (!online) return setError('Pas de réseau. La suppression a besoin d’Internet.')
    if (!password) return setError('Entrez votre mot de passe.')
    setBusy(true)
    setError('')
    try {
      await confirmPassword(password)
    } catch (err) {
      setBusy(false)
      return setError(authErrorMessage(err, true).text)
    }
    try {
      // Tant que la suppression est en cours, l’app ne recrée pas de profil vide.
      setClosingAccount(true)
      await leavePack(auth.currentUser?.uid ?? '')
      await eraseUserData()
      await deleteAccount()
    } catch {
      setClosingAccount(false)
      setBusy(false)
      setError('La suppression n’a pas pu se terminer. Réessayez dans un instant.')
    }
  }

  return (
    <Sheet label="Supprimer mon compte" onClose={busy ? () => undefined : onClose}>
      <h2 className="title-section mt-1">Supprimer mon compte et mes données ?</h2>
      <p className="text-size-large leading-snug">Tout ce qui concerne {dogName} sera effacé pour toujours : profil, carnet, photos, documents, calendrier et progression. On ne peut pas revenir en arrière.</p>
      <label className="flex flex-col gap-1.5">
        <span className="text-size-regular font-semibold">Votre mot de passe, pour confirmer</span>
        <span className="flex gap-2">
          <input type={shown ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={error ? true : undefined} className={`field min-w-0 flex-1 ${error ? 'border-danger' : ''}`} />
          <button type="button" aria-pressed={shown} onClick={() => setShown(!shown)} className="btn btn-tertiary shrink-0 px-4">
            {shown ? 'Masquer' : 'Afficher'}
          </button>
        </span>
      </label>
      {error && (
        <p role="alert" className="text-size-regular font-semibold text-danger">
          {error}
        </p>
      )}
      <DangerButton onClick={() => void erase()} disabled={busy} aria-busy={busy} className="mt-1">
        {busy ? 'Suppression en cours…' : 'Tout supprimer définitivement'}
      </DangerButton>
      <button type="button" onClick={onClose} disabled={busy} className="btn btn-primary">
        Garder mon compte
      </button>
    </Sheet>
  )
}

/** Le profil du chien (T-136, maquette E-Profil) : on l’ouvre en touchant sa photo sur Aujourd’hui. Des lignes, une par sujet. */
export default function Profile() {
  const { dog, usage, pendingCount, online } = useData()
  const today = useToday()
  const back = useBack('/')
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  // Réglages de l’app iOS seulement ; balades détectées et partage en direct reviennent avec la carte.
  const [setting, setSetting] = useState<'notifications' | 'detectees' | 'proches'>()
  // Visiteur (T-048) : il regarde le profil, sans rien régler.
  const readOnly = useReadOnly()

  const email = auth.currentUser?.email ?? ''
  const spaceLevel = usageLevel(usage, accountQuota())
  const status = questionnaireStatus(dog.questionnaire)
  const worries = worryPills(dog.reactions ?? reactionsFromFears(dog.fears ?? [])).filter((p) => p.tone === 'worry')
  const meals = dog.feeding?.meals.length ?? 0
  const breed = dog.breed ? `${dog.breed.charAt(0).toLocaleLowerCase('fr')}${dog.breed.slice(1)}` : ''
  const identity = [isValidISO(dog.birthDate) ? place(`Né le ${formatLong(dog.birthDate)}`) : '', dog.chip ? `puce ${dog.chip}` : ''].filter(Boolean).join(', ')
  const open = (to: string) => (readOnly ? {} : { to, back: 'Profil' })

  return (
    <main className="mx-auto flex max-w-page flex-col gap-4 px-5 pb-safe-10 md:gap-(--gap) md:px-page md:pt-safe-9">
      <header className="screen-bar -mx-5 flex items-center justify-between px-5 md:px-page md:hidden">
        <BackLink label="Aujourd’hui" onClick={back} />
      </header>

      <Terrain>
        <div className="flex items-center gap-4">
          <span className="flex shrink-0 rounded-full border-4 border-solid border-surface">
            <DogPhoto size={88} alt={`Photo ${ofName(dog.name)}`} />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="title-screen [overflow-wrap:anywhere]">{dog.name}</h1>
            <p className="text-size-large leading-[1.4] text-body">{[isValidISO(dog.birthDate) ? formatAgeShort(dog.birthDate, today) : '', breed].filter(Boolean).join(', ')}</p>
          </div>
          {!readOnly && (
            <Link to="/profil/modifier" className="btn btn-blanc hidden px-6 md:flex">
              Modifier
            </Link>
          )}
        </div>
      </Terrain>
      <Pending show={dog.pending} />

      <div className="cols">
        <div className="col">
          <h2 className="title-section mt-2 -mb-1 md:mt-0">Son quotidien</h2>
          <RowCard label="Son quotidien">
            <Row icon={<PawIcon size={22} color="currentColor" />} title="Son identité" detail={(readOnly && identity) || 'Naissance, puce, race'} {...open('/profil/modifier')} />
            <Row icon={<InfoIcon />} title={place('Ce qui l’inquiète')} detail={worries.length ? worries.map((p, i) => (i ? `${p.label.charAt(0).toLocaleLowerCase('fr')}${p.label.slice(1)}` : p.label)).join(', ') : 'Pas encore renseigné'} {...open('/questionnaire?etape=reactions')} />
            <Row icon={<CalendarIcon />} title="Ses repas et ses sorties" detail={`${meals ? `${meals} repas` : 'Repas à renseigner'}, 3 sorties`} {...open('/profil/quotidien')} />
            {!readOnly && <Row icon={<NoteIcon />} title={status.complete ? 'Ses réponses de départ' : 'Compléter son profil'} detail={statusLabel(status)} to={status.complete ? '/questionnaire?etape=fin' : '/questionnaire'} />}
          </RowCard>

          <h2 className="title-section mt-2 -mb-1 md:mt-0">Ses contacts</h2>
          <RowCard label="Ses contacts">
            <ContactRow role="Vétérinaire" action="le vétérinaire" contact={dog.vet} />
            <ContactRow role="Éducateur" action="l’éducateur" contact={dog.trainer} />
          </RowCard>
        </div>
        <div className="col">
          {DEMO ? (
            <DemoAccount />
          ) : readOnly ? (
            <VisitorAccount />
          ) : (
            <>
              <h2 className="title-section mt-2 -mb-1 md:mt-0">Vous</h2>
              {(pendingCount > 0 || !online || spaceLevel !== 'ok') && (
                <div role="status" className="flex flex-col gap-1 rounded-field bg-info-soft px-4 py-3 text-size-regular leading-snug font-semibold text-info-ink">
                  {!online && <p>Hors ligne. Tout reste gardé sur cet appareil.</p>}
                  {pendingCount > 0 && <p>{pendingCount > 1 ? `${pendingCount} éléments en attente d’envoi` : '1 élément en attente d’envoi'}</p>}
                  {spaceLevel !== 'ok' && <p>{spaceLevel === 'plein' ? FULL_MESSAGE : ALMOST_FULL_MESSAGE}</p>}
                </div>
              )}
              <ConfirmEmail online={online} />
              <RowCard label="Vous">
                <Row icon={<HeartIcon />} title="Partager avec un proche" detail="Il voit tout, sans rien modifier" to="/profil/proches" />
                {!isNative() && <Row icon={<MoonIcon />} title="Le rappel du soir" detail="Un seul par jour, si vous voulez" to="/profil/rappel" back="Profil" />}
                {isNative() && <Row icon={<InfoIcon />} title="Notifications" detail="Missions, soins, sorties" onClick={() => setSetting('notifications')} />}
                {isNative() && WALK_MAP && <Row icon={<PawIcon size={22} color="currentColor" />} title="Balades détectées" detail="Apple Watch et iPhone" onClick={() => setSetting('detectees')} />}
                {isNative() && WALK_MAP && <Row icon={<ShareIcon />} title="Partage en direct" detail="Les proches qui suivent la balade" onClick={() => setSetting('proches')} />}
                {!isStandalone() && <Row icon={<ShareIcon />} title={`Mettre ${APP_NAME} sur le téléphone`} to="/installer" />}
                <Row icon={<LockIcon />} title="Changer mon mot de passe" onClick={() => setChangingPassword(true)} />
                <Row icon={<InfoIcon />} title="Vos données et vous" to="/confidentialite" />
              </RowCard>
              <button type="button" onClick={() => setConfirmLogout(true)} className="btn btn-tertiary min-h-14">
                Se déconnecter
              </button>
              <button type="button" onClick={() => setDeleting(true)} className="btn-text min-h-11 self-center px-4 text-danger">
                Supprimer mon compte
              </button>
              <p className="text-center text-size-small leading-snug [overflow-wrap:anywhere] text-muted">Connecté avec {email}</p>
            </>
          )}
        </div>
      </div>

      <p className="text-center text-size-small text-muted">{versionLabel(new Date(__BUILD_TIME__))}</p>

      {setting === 'notifications' && (
        <Sheet label="Notifications" onClose={() => setSetting(undefined)}>
          <NotificationSettings />
        </Sheet>
      )}
      {setting === 'detectees' && (
        // R-079 (Apple Watch et, T-121, la distance à pied de l’iPhone), T-103 (photos des balades) : ce que l’app iOS repère seule.
        <Sheet label="Balades détectées" onClose={() => setSetting(undefined)}>
          <section className="flex flex-col gap-2.5">
            <h2 className="title-section">Apple Watch</h2>
            <WatchOptIn />
          </section>
          {/* T-122 : le tracé enregistré seul en sortant de chez soi. */}
          <AutoWalkSetting />
          <WalkPhotosSetting />
        </Sheet>
      )}
      {setting === 'proches' && (
        <Sheet label="Partage en direct" onClose={() => setSetting(undefined)}>
          <ProchesSection />
        </Sheet>
      )}

      {changingPassword && <PasswordSheet onClose={() => setChangingPassword(false)} />}
      {deleting && <DeleteAccountSheet dogName={dog.name} online={online} onClose={() => setDeleting(false)} />}

      {confirmLogout && (
        <ConfirmSheet
          title="Se déconnecter ?"
          message={
            pendingCount > 0
              ? `Attention : ${pendingCount > 1 ? `${pendingCount} éléments ne sont pas encore envoyés` : "1 élément n’est pas encore envoyé"}. Reconnectez-vous à Internet avant de vous déconnecter pour ne rien perdre.`
              : 'Vos données restent en sécurité dans votre compte. Il faudra votre mot de passe pour revenir.'
          }
          confirmLabel="Se déconnecter"
          onCancel={() => setConfirmLogout(false)}
          onConfirm={() => void stopPushHere().finally(() => logOut())}
        />
      )}
    </main>
  )
}

/** Modifier le profil : plein écran. */
export function ProfileEditScreen() {
  const { dog } = useData()
  const back = useBack('/profil')
  return <ProfileEdit dog={dog} onClose={back} />
}
