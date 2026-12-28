import { useEffect, useState } from 'react'
import { signupOpen } from '../../lib/signup'
import { isNative } from '../../native'
import { AuthFrame } from './AuthFrame'
import Login from './Login'
import { Presentation } from './Presentation'
import { Privacy } from './Privacy'
import SignUp from './SignUp'

type Screen = 'presentation' | 'creation' | 'connexion'

/**
 * Sans compte connecté (T-126). Création ouverte : présentation de l’app, puis créer son compte ou se connecter.
 * Création fermée (le réglage par défaut) : la même présentation, sans création de compte (T-127). Dans l’app iOS,
 * installée par Martin, la connexion s’ouvre directement.
 */
export default function Door() {
  const open = signupOpen(import.meta.env)
  const presented = open || !isNative()
  const [screen, setScreen] = useState<Screen>(presented ? 'presentation' : 'connexion')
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
        <AuthFrame>
        {screen === 'presentation' && <Presentation onCreate={open ? () => setScreen('creation') : undefined} onSignIn={() => setScreen('connexion')} />}
        {screen === 'creation' && <SignUp initialEmail={email} onBack={() => setScreen('presentation')} onSignIn={go('connexion')} onPrivacy={() => setPrivacy(true)} />}
        {screen === 'connexion' && (
          <Login initialEmail={email} onBack={presented ? () => setScreen('presentation') : undefined} onCreate={open ? go('creation') : undefined} onPrivacy={() => setPrivacy(true)} />
        )}
        </AuthFrame>
      </div>
    </>
  )
}
