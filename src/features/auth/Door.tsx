import { useEffect, useState } from 'react'
import { signupOpen } from '../../lib/signup'
import Login from './Login'
import { Presentation } from './Presentation'
import { Privacy } from './Privacy'
import SignUp from './SignUp'

type Screen = 'presentation' | 'creation' | 'connexion'

/**
 * Sans compte connecté (T-126). Création ouverte : présentation de l’app, puis créer son compte ou se connecter.
 * Création fermée (le réglage par défaut) : la connexion seule, comme avant.
 */
export default function Door() {
  const open = signupOpen(import.meta.env)
  const [screen, setScreen] = useState<Screen>(open ? 'presentation' : 'connexion')
  const [privacy, setPrivacy] = useState(false)
  // L’e-mail déjà tapé suit d’un écran à l’autre.
  const [email, setEmail] = useState('')
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen, privacy])

  const go = (next: Screen) => (typed?: string) => {
    if (typed !== undefined) setEmail(typed)
    setScreen(next)
  }

  // Par-dessus, sans démonter le formulaire : rien de ce qui est tapé n’est perdu en lisant la page.
  return (
    <>
      {privacy && <Privacy onBack={() => setPrivacy(false)} />}
      <div hidden={privacy}>
        {screen === 'presentation' && <Presentation onCreate={() => setScreen('creation')} onSignIn={() => setScreen('connexion')} />}
        {screen === 'creation' && <SignUp initialEmail={email} onBack={() => setScreen('presentation')} onSignIn={go('connexion')} onPrivacy={() => setPrivacy(true)} />}
        {screen === 'connexion' && (
          <Login initialEmail={email} onBack={open ? () => setScreen('presentation') : undefined} onCreate={open ? go('creation') : undefined} onPrivacy={() => setPrivacy(true)} />
        )}
      </div>
    </>
  )
}
