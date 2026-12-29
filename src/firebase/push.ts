import { deleteDoc, getDoc, setDoc } from 'firebase/firestore'
import { REMINDER_TIME_ZONE, vapidKeyBytes } from '../lib/reminder'
import { userDoc } from './paths'
import { APP_NAME } from '../appName'
import { isNative } from '../native'

// Le rappel du soir (T-143) : l’abonnement push de cet appareil, users/{uid}/push/{appareil}. `daily: true` = activé ici.
// Les abonnements d’avant (soir, sorties) n’ont pas ce champ : ils ne reçoivent plus rien.

export const VAPID_KEY = (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined) ?? ''
const DEVICE_KEY = 'billy.appareil'

/** Un identifiant par appareil, gardé sur l’appareil : chaque iPhone a son propre abonnement. */
function deviceId(): string {
  try {
    const known = localStorage.getItem(DEVICE_KEY)
    if (known) return known
    const created = crypto.randomUUID()
    localStorage.setItem(DEVICE_KEY, created)
    return created
  } catch {
    return 'appareil'
  }
}

const deviceRef = () => userDoc('push', deviceId())

const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
/** iPhone ou iPad (un iPad se présente comme un Mac, avec un écran tactile). */
const isAppleTouch = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/** Sur iPhone et iPad, les notifications n’existent que pour l’app ouverte depuis l’écran d’accueil. */
export const mustInstall = () => !isNative() && isAppleTouch() && !isStandalone()
// Le push web passe par le service worker (push-sw.js) : pas dans l’app iOS, qui n’en a pas.
export const canPush = () => !isNative() && Boolean(VAPID_KEY) && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

const subscriptionHere = async () => (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription()

/** Le rappel est-il vraiment actif sur cet appareil ? Il faut l’accord du téléphone, l’abonnement et le compte. */
export async function readReminder(): Promise<boolean> {
  if (!canPush() || Notification.permission !== 'granted' || !(await subscriptionHere())) return false
  return (await getDoc(deviceRef())).data()?.daily === true
}

/**
 * Active le rappel. L’accord est demandé au toucher, comme l’exige l’iPhone.
 * Renvoie un message d’erreur, ou rien si c’est fait.
 */
export async function enableReminder(): Promise<string | undefined> {
  if ((await Notification.requestPermission()) !== 'granted') return `Les notifications sont refusées. Autorisez-les pour ${APP_NAME} dans les réglages de votre appareil.`
  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration?.active) return `${APP_NAME} finit de s’installer. Réessayez dans un instant.`
  const subscription = (await registration.pushManager.getSubscription()) ?? (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKeyBytes(VAPID_KEY) as BufferSource }))
  await setDoc(deviceRef(), { subscription: subscription.toJSON(), timeZone: REMINDER_TIME_ZONE, createdAt: new Date().toISOString(), daily: true })
  return undefined
}

export async function disableReminder(): Promise<void> {
  await deleteDoc(deviceRef())
  await stopPushHere()
}

/** Cet appareil ne reçoit plus rien (aussi à la déconnexion : le rappel nomme le chien). Le script d’envoi efface l’abonnement mort. */
export async function stopPushHere(): Promise<void> {
  await (await subscriptionHere().catch(() => undefined))?.unsubscribe().catch(() => false)
}
