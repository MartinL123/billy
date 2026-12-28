import { APP_NAME } from '../../appName'
import { currentEmail, logOut } from '../../firebase/auth'
import { Splash } from './Splash'

/** Un compte qui n’est pas sur la liste des testeurs (T-127) : on dit pourquoi, et quoi faire. */
export function PrivateTest() {
  return (
    <Splash title={`${APP_NAME} est en test privé`}>
      <p>Le compte {currentEmail()} n’a pas encore d’accès. Demandez-le à Martin, puis réessayez.</p>
      <div className="mt-6 flex flex-col gap-3">
        <button type="button" onClick={() => window.location.reload()} className="btn btn-main">
          Réessayer
        </button>
        <button type="button" onClick={() => void logOut()} className="btn btn-tertiary">
          Se déconnecter
        </button>
      </div>
    </Splash>
  )
}
