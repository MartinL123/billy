import { useEffect, useState } from 'react'
import { FirebaseError } from 'firebase/app'
import { currentEmail, emailConfirmed, resendConfirmation } from '../../firebase/auth'
import { signupOpen } from '../../lib/signup'

/**
 * T-148 : confirmer son adresse, sans bloquer l’app. Seulement quand chacun crée son compte : ceux que Martin crée
 * n’ont pas d’adresse à confirmer.
 */
export function ConfirmEmail({ online }: { online: boolean }) {
  const asked = signupOpen(import.meta.env)
  const [waiting, setWaiting] = useState(false)
  const [state, setState] = useState<'pret' | 'envoi' | 'envoye' | 'trop' | 'rate'>('pret')

  useEffect(() => {
    if (!asked) return
    let here = true
    void emailConfirmed().then((ok) => here && setWaiting(!ok))
    return () => {
      here = false
    }
  }, [asked, online])

  if (!waiting) return null
  const send = async () => {
    setState('envoi')
    try {
      await resendConfirmation()
      setState('envoye')
    } catch (error) {
      setState(error instanceof FirebaseError && error.code === 'auth/too-many-requests' ? 'trop' : 'rate')
    }
  }
  return (
    <section aria-label="Confirmer votre e-mail" className="flex flex-col gap-2 rounded-field bg-info-soft px-4 py-3 text-size-regular leading-snug text-info-ink">
      <p className="[overflow-wrap:anywhere]">
        <strong>Confirmez votre e-mail.</strong> Touchez le lien envoyé à {currentEmail()}. Cette adresse servira si vous oubliez votre mot de passe.
      </p>
      <p role="status" className={state === 'pret' || state === 'envoi' ? 'sr-only' : 'font-semibold'}>
        {state === 'envoye' && 'E-mail envoyé. Regardez aussi dans les indésirables.'}
        {state === 'trop' && 'Déjà envoyé plusieurs fois. Réessayez dans quelques minutes.'}
        {state === 'rate' && 'L’e-mail n’est pas parti. Réessayez.'}
      </p>
      {state !== 'envoye' && (
        <button type="button" onClick={() => void send()} disabled={!online || state === 'envoi'} className="btn btn-secondary min-h-11 self-start px-4">
          Renvoyer l’e-mail
        </button>
      )}
    </section>
  )
}
