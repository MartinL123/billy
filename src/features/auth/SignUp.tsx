import { useId, useState, type FormEvent } from 'react'
import { BackLink } from '../../components/BackLink'
import { PasswordField } from '../../components/PasswordField'
import { Terrain } from '../../components/Terrain'
import { authErrorMessage, MIN_PASSWORD, signUp, type AuthMessage } from '../../firebase/auth'
import { APP_NAME } from '../../appName'
import { saveSource } from '../../firebase/db'
import { signupError, SOURCES, type Source } from '../../lib/signup'

/** Créer son compte (T-126) : un e-mail, un mot de passe, rien d’autre. Le chien vient juste après, au questionnaire. */
export default function SignUp({ initialEmail, onBack, onSignIn, onPrivacy }: { initialEmail: string; onBack: () => void; onSignIn: (email: string) => void; onPrivacy: () => void }) {
  const id = useId()
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [source, setSource] = useState<Source | ''>('')
  const [error, setError] = useState<AuthMessage | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    const problem = signupError(email, password, MIN_PASSWORD)
    setError(problem ?? null)
    if (problem) return
    setBusy(true)
    try {
      // Connecté dans la foulée : App affiche la suite.
      await signUp(email, password)
      if (source) saveSource(source)
    } catch (err) {
      setError(authErrorMessage(err))
      setBusy(false)
    }
  }

  const emailError = error?.field === 'email' ? error.text : undefined
  return (
    <main className="mx-auto flex min-h-dvh max-w-page flex-col px-5 pt-[calc(env(safe-area-inset-top)+4px)] pb-[calc(env(safe-area-inset-bottom)+20px)]">
      <div className="-ml-2 flex">
        <BackLink label="Retour" onClick={onBack} />
      </div>
      <Terrain className="terrain-tel">
        <h1 className="title-screen mt-3">Créer mon compte</h1>
        <p className="mt-2 text-[1rem] leading-[1.4] text-body">Puis trois questions sur votre chien, et c’est parti.</p>
      </Terrain>
      <form onSubmit={submit} noValidate className="mt-5 flex flex-1 flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={id} className="text-[0.8824rem] font-semibold">
            E-mail
          </label>
          <input
            id={id}
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? `${id}-err` : undefined}
            className={`field ${emailError ? 'border-danger' : ''}`}
          />
          {emailError && (
            <div id={`${id}-err`} role="alert" className="text-sm font-medium text-danger">
              {emailError}
            </div>
          )}
        </div>
        <PasswordField label={`Mot de passe (${MIN_PASSWORD} caractères au moins)`} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} error={error?.field === 'password' ? error.text : undefined} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-source`} className="text-[0.8824rem] font-semibold">
            Comment avez-vous connu {APP_NAME}{'\u00a0'}? <span className="font-normal text-muted">Facultatif</span>
          </label>
          <select id={`${id}-source`} value={source} onChange={(e) => setSource(e.target.value as Source | '')} className="field">
            <option value="">Choisir</option>
            {SOURCES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col items-start text-[0.8824rem] leading-snug text-muted">
          <p>Votre e-mail sert seulement à vous connecter.</p>
          <button type="button" onClick={onPrivacy} className="btn-text -ml-1 min-h-11 px-1">
            Vos données et vous
          </button>
        </div>
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <button type="submit" disabled={busy} aria-busy={busy || undefined} className="btn btn-main">
            {busy ? 'Création…' : 'Créer mon compte'}
          </button>
          <button type="button" onClick={() => onSignIn(email)} className="btn-text min-h-11 self-center px-3">
            J’ai déjà un compte
          </button>
        </div>
      </form>
    </main>
  )
}
