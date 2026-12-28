import { useState, type FormEvent } from 'react'
import { PawIcon } from '../../components/Icons'
import { PasswordField } from '../../components/PasswordField'
import { Terrain } from '../../components/Terrain'
import { InstallGuide } from '../account/Install'
import { authErrorMessage, resetPassword, signIn, type AuthMessage } from '../../firebase/auth'
import { BackLink } from '../../components/BackLink'
import { APP_NAME } from '../../appName'
import { isNative } from '../../native'

export function Logo() {
  return (
    <div className="flex size-14 items-center justify-center rounded-[17px] bg-primary">
      <PawIcon size={32} />
    </div>
  )
}

/** `onCreate` / `onBack` : seulement quand la création de compte est ouverte (voir Door). */
export default function Login({ initialEmail = '', onBack, onCreate, onPrivacy }: { initialEmail?: string; onBack?: () => void; onCreate?: (email: string) => void; onPrivacy: () => void }) {
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<AuthMessage | null>(null)
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [installing, setInstalling] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setInfo('')
    if (!email.trim()) return setError({ field: 'email', text: 'Entrez votre adresse e-mail.' })
    if (!password) return setError({ field: 'password', text: 'Entrez votre mot de passe.' })
    setBusy(true)
    try {
      await signIn(email, password)
    } catch (err) {
      // L’e-mail saisi est conservé ; seul le message apparaît sous le champ.
      setError(authErrorMessage(err))
      setBusy(false)
    }
  }

  const forgot = async () => {
    setError(null)
    setInfo('')
    if (!email.trim()) return setError({ field: 'email', text: 'Entrez votre adresse e-mail pour recevoir le lien.' })
    try {
      await resetPassword(email)
      setInfo('Si un compte existe pour cette adresse, un e-mail de réinitialisation vient de partir.')
    } catch (err) {
      setError(authErrorMessage(err))
    }
  }

  if (installing) return <InstallGuide onBack={() => setInstalling(false)} backLabel="Connexion" />

  const fieldClass = (field: AuthMessage['field']) => `field ${error?.field === field ? 'border-danger' : ''}`

  return (
    <main className={`mx-auto flex min-h-dvh max-w-page flex-col px-5 ${onBack ? 'pt-[calc(env(safe-area-inset-top)+4px)]' : 'pt-[calc(env(safe-area-inset-top)+72px)]'} pb-[calc(env(safe-area-inset-bottom)+32px)]`}>
      {onBack && (
        <div className="-ml-2 mb-3 flex">
          <BackLink label="Retour" onClick={onBack} />
        </div>
      )}
      <Terrain className="terrain-tel">
        <h1 className="title-screen">Bon retour</h1>
        <p className="mt-2 text-[1rem] leading-[1.4] text-body">Votre chien vous attend.</p>
      </Terrain>

      <form onSubmit={submit} noValidate className="mt-5 flex flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-[0.8824rem] font-semibold">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error?.field === 'email' || undefined}
            aria-describedby={error?.field === 'email' ? 'email-err' : undefined}
            className={fieldClass('email')}
          />
          {error?.field === 'email' && (
            <div id="email-err" role="alert" className="text-sm font-medium text-danger">
              {error.text}
            </div>
          )}
        </div>
        <PasswordField label="Mot de passe" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={error?.field === 'password' ? error.text : undefined} />
        <button type="button" onClick={forgot} className="btn-text -mt-2 min-h-11 self-end px-1">
          Mot de passe oublié{'\u00a0'}?
        </button>
        {info && (
          <p role="status" className="rounded-field bg-info-soft px-3.5 py-3 text-sm leading-snug text-info-ink">
            {info}
          </p>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <button type="submit" disabled={busy} aria-busy={busy || undefined} className="btn btn-main">
            {busy ? 'Connexion…' : 'Se connecter'}
          </button>
          {onCreate && (
            <button type="button" onClick={() => onCreate(email)} className="btn-text min-h-11 self-center px-3">
              Pas encore de compte{'\u00a0'}? Le créer
            </button>
          )}
          {/* Dans l’app iOS, elle est déjà installée. */}
          {!onCreate && !isNative() && (
            <button type="button" onClick={() => setInstalling(true)} className="btn-text min-h-11 self-center px-3">
              Mettre {APP_NAME} sur mon téléphone
            </button>
          )}
          <button type="button" onClick={onPrivacy} className="btn-text min-h-11 self-center px-3 text-[0.8824rem]">
            Vos données et vous
          </button>
        </div>
      </form>
    </main>
  )
}
