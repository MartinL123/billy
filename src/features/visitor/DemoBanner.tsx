import { APP_NAME } from '../../appName'
import { DEMO } from '../../features'

/** Tout revient comme au début : la démo ne vit que dans la page (T-159). */
const restart = () => {
  window.location.hash = '#/'
  window.location.reload()
}

/** En haut des onglets de la démo sans compte (T-159) : ce qu’on regarde, et comment recommencer. */
export function DemoBanner() {
  if (!DEMO) return null
  return (
    <aside aria-label="Démo" className="mx-4 mb-5 flex min-h-11 items-center gap-2.5 rounded-field bg-primary-soft py-1 pr-1.5 pl-3.5 text-primary-dark md:mx-(--gutter)">
      <p className="min-w-0 flex-1 text-size-regular leading-snug font-semibold">Démo : Oslo est inventé, rien n’est enregistré.</p>
      <button type="button" onClick={restart} className="btn-text min-h-11 shrink-0 px-2">
        Recommencer
      </button>
    </aside>
  )
}

/** Dans le profil de la démo, à la place des réglages du compte. */
export function DemoAccount() {
  return (
    <>
      <h2 className="title-section mt-2 -mb-1 md:mt-0">Cette démo</h2>
      <section className="card flex flex-col gap-3 p-[18px]">
        <p className="text-size-large leading-[1.4]">Oslo est un chien inventé. Essayez tout : ce que vous ajoutez reste sur cette page, et s’efface quand vous la fermez.</p>
        <p className="text-size-medium leading-[1.4] text-body">Avec un compte, {APP_NAME} garde tout, même sans réseau, et permet d’inviter un proche.</p>
        <button type="button" onClick={restart} className="btn btn-secondary">
          Recommencer la démo
        </button>
      </section>
    </>
  )
}
