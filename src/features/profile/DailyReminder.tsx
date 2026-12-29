import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { APP_NAME } from '../../appName'
import { SWITCH } from '../../components/Form'
import { canPush, disableReminder, enableReminder, mustInstall, readReminder } from '../../firebase/push'
import { useData } from '../../firebase/store'
import { realDogName } from '../../lib/dogName'
import { reminderText } from '../../lib/reminder'
import { ProfileScreen } from './ProfileScreens'

/**
 * Profil › « Le rappel du soir » (T-143) : un seul interrupteur, éteint par défaut. L’accord du téléphone est demandé au
 * toucher. Pas d’heure à choisir : l’envoi gratuit n’est pas ponctuel, on dit donc « entre 18 h et 22 h ».
 */
export function DailyReminder() {
  const { dog } = useData()
  const [enabled, setEnabled] = useState<boolean>()
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ text: string; error?: boolean }>()
  const install = mustInstall()
  const possible = canPush()
  const example = reminderText(realDogName(dog))

  useEffect(() => {
    let alive = true
    readReminder()
      .catch(() => false)
      .then((on) => alive && setEnabled(on))
    return () => {
      alive = false
    }
  }, [])

  const toggle = async () => {
    if (busy) return
    if (!navigator.onLine) return setNote({ text: 'Pas de réseau. Le rappel se règle avec Internet.', error: true })
    setBusy(true)
    setNote(undefined)
    try {
      if (enabled) {
        await disableReminder()
        setEnabled(false)
        setNote({ text: 'Le rappel est éteint.' })
      } else {
        const error = await enableReminder()
        setEnabled(!error)
        setNote(error ? { text: error, error: true } : { text: 'C’est noté. Premier rappel le prochain soir sans rien de noté.' })
      }
    } catch {
      setNote({ text: 'Le rappel n’a pas pu être modifié. Vérifiez votre connexion et réessayez.', error: true })
    }
    setBusy(false)
  }

  return (
    <ProfileScreen title="Le rappel du soir">
      <div className="flex flex-col gap-5 md:max-w-[620px]">
        <p className="text-size-large leading-[1.4] text-body">Une seule notification par jour, entre 18&nbsp;h et 22&nbsp;h. Jamais si vous avez déjà fait sa mission ou noté un souvenir.</p>

        <figure className="m-0 flex flex-col gap-2">
          <figcaption className="text-size-medium text-discret">Ce que vous recevrez</figcaption>
          <div className="card flex items-center gap-3 p-4">
            <img src={`${import.meta.env.BASE_URL}icons/icon-192.png`} alt="" className="size-11 shrink-0 rounded-field" />
            <p className="flex min-w-0 flex-col gap-0.5 leading-[1.35]">
              <span className="text-size-large font-bold [overflow-wrap:anywhere]">{example.title}</span>
              <span className="text-size-medium text-body">{example.body}</span>
            </p>
          </div>
        </figure>

        {install ? (
          <>
            <p className="text-size-large leading-[1.4] text-body">Sur iPhone et iPad, il faut d’abord mettre {APP_NAME} sur l’écran d’accueil, puis l’ouvrir depuis son icône.</p>
            <Link to="/installer" className="btn btn-primary min-h-14">
              Voir comment faire
            </Link>
          </>
        ) : !possible ? (
          <p className="text-size-large leading-[1.4] text-body">Les notifications ne sont pas disponibles dans ce navigateur.</p>
        ) : (
          <label className="flex min-h-14 items-center justify-between gap-3.5 rounded-button bg-surface px-4 text-size-large font-semibold">
            Me rappeler le soir
            <input type="checkbox" role="switch" {...SWITCH} checked={enabled ?? false} disabled={busy || enabled === undefined} onChange={() => void toggle()} className="shrink-0 accent-primary" />
          </label>
        )}
        {note && (
          <p role={note.error ? 'alert' : 'status'} className={`text-size-large leading-[1.4] ${note.error ? 'text-danger' : 'text-primary-dark'}`}>
            {note.text}
          </p>
        )}
      </div>
    </ProfileScreen>
  )
}
