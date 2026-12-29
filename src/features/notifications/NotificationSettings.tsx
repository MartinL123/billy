import { APP_NAME } from '../../appName'
import { useEffect, useState } from 'react'
import { SWITCH } from '../../components/Form'
import { updateDog } from '../../firebase/db'
import { useData } from '../../firebase/store'
import { ofName } from '../../lib/gender'
import { autoWalkNoticeOn, readPrefs, watchArrivalOn, type NotificationKind } from '../../lib/localNotifications'
import { parkOfferOn } from '../../lib/parkDwell'
import { askNotificationPermission, notificationPermission, type Permission } from './localNotifications'

type SettingKind = NotificationKind | 'balade' | 'seule' | 'parc'

const KINDS: { id: SettingKind; title: string; detail: (name: string) => string }[] = [
  { id: 'soin', title: 'Soin à venir', detail: () => 'La veille à 18\u00a0h\u00a0: « Vermifuge demain »' },
  { id: 'sortie', title: 'Sortie prévue', detail: () => '15\u00a0min avant chaque sortie, si elle n’est pas déjà notée' },
  { id: 'recap', title: 'Récap du dimanche', detail: (name) => `Le dimanche à 18\u00a0h, la semaine ${ofName(name)}` },
  // T-084 : programmée par l’iPhone lui-même, réveillé par Santé ; jamais entre 22 h et 7 h.
  { id: 'balade', title: 'Quand une balade de la Watch arrive', detail: (name) => `« Belle balade avec ${name.trim() || 'votre chien'}\u00a0! », jamais entre 22\u00a0h et 7\u00a0h` },
  // R-116 : envoyée par l’iPhone au retour dans la zone, jamais au départ.
  { id: 'seule', title: 'Quand une balade s’enregistre seule', detail: (name) => `Au retour\u00a0: «\u00a0Balade enregistrée\u00a0: 32\u00a0min, 1,9\u00a0km. C’était avec ${name.trim() || 'votre chien'}\u00a0?\u00a0»` },
  // T-101 : pendant une balade lancée, si la mission du jour n’est pas faite (bandeau, ou notification écran verrouillé).
  { id: 'parc', title: 'Me proposer un exercice au parc pendant une balade', detail: () => 'Une fois par balade, si la mission du jour n’est pas faite' },
]

/**
 * Profil › Notifications (app iOS, T-042) : un interrupteur par type. L’autorisation d’iOS est demandée au premier
 * interrupteur allumé, jamais au lancement.
 */
export function NotificationSettings() {
  const { dog } = useData()
  const prefs = { ...readPrefs(dog.notifications), balade: watchArrivalOn(dog.notifications), seule: autoWalkNoticeOn(dog.notifications), parc: parkOfferOn(dog.notifications) }
  const [permission, setPermission] = useState<Permission>()

  useEffect(() => {
    notificationPermission().then(setPermission).catch(() => setPermission('denied'))
  }, [])

  // R-067 : l’autorisation d’abord ; refusée, l’interrupteur reste éteint et la phrase dessous explique pourquoi.
  const toggle = async (kind: SettingKind) => {
    const on = !prefs[kind]
    if (on && permission !== 'granted') {
      const answer = await askNotificationPermission().catch(() => 'denied' as const)
      setPermission(answer)
      if (answer !== 'granted') return
    }
    updateDog({ notifications: { ...dog.notifications, ...prefs, [kind]: on } })
  }

  return (
    <section className="flex flex-col gap-2.5">
      <h2 className="title-section">Notifications</h2>
      <div className="card flex flex-col p-4">
        {KINDS.map((kind, i) => (
          <label key={kind.id} className={`flex min-h-14 items-center justify-between gap-3.5 py-2 ${i ? 'border-t border-divider' : ''}`}>
            <span className="flex flex-col gap-0.5">
              <span className="text-size-large font-bold">{kind.title}</span>
              <span className="text-size-regular leading-snug text-muted">{kind.detail(dog.name)}</span>
            </span>
            <input type="checkbox" role="switch" {...SWITCH} checked={prefs[kind.id]} onChange={() => void toggle(kind.id)} className="shrink-0 accent-primary" />
          </label>
        ))}
        {permission === 'denied' && (
          <p role="status" className="mt-2 text-size-regular leading-snug text-primary-dark">
            Les notifications sont coupées pour {APP_NAME}, les interrupteurs restent éteints. Pour les recevoir : Réglages › Notifications › {APP_NAME}.
          </p>
        )}
      </div>
    </section>
  )
}
