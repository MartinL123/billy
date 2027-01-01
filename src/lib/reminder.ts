// Le rappel du soir (T-143, T-008) : un Web Push au plus par jour, envoyé par une tâche planifiée GitHub. Ce fichier
// n’importe rien : il est lu tel quel par le script d’envoi (scripts/rappel-soir.mjs) et par les tests.

export const REMINDER_TIME_ZONE = 'Europe/Paris'
/**
 * Entre 18 h et 22 h, sans heure précise : les tâches planifiées gratuites de GitHub partent avec des heures de retard
 * (mesuré du 14 au 21 octobre 2026 : toutes les 2 à 5 h au lieu de 15 min ; le 30 décembre, six heures de retard). On ne
 * promet donc pas une heure.
 */
export const REMINDER_FROM = 18 * 60
export const REMINDER_UNTIL = 22 * 60
/** Un passage arrivé un peu avant 18 h attend sur place : le suivant pourrait n’arriver qu’après 22 h. */
export const REMINDER_MAX_WAIT = 180

/** La date et l’heure locales d’un instant, dans un fuseau (heure d’été et d’hiver gérées par le système). */
export function localParts(now: Date, timeZone: string): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00'
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

/** Faut-il s’en occuper maintenant ? Le rappel est activé, c’est le soir, et rien n’est parti aujourd’hui (`lastSent`). */
export function isDue(device: { daily?: boolean; timeZone?: string; lastSent?: string }, now: Date): boolean {
  if (device.daily !== true) return false
  const local = localParts(now, device.timeZone || REMINDER_TIME_ZONE)
  return device.lastSent !== local.date && local.minutes >= REMINDER_FROM && local.minutes < REMINDER_UNTIL
}

/** Combien de minutes attendre avant 18 h : 0 si c’est déjà le soir, ou si c’est trop tôt pour attendre. */
export function minutesToWait(now: Date): number {
  const wait = REMINDER_FROM - localParts(now, REMINDER_TIME_ZONE).minutes
  return wait > 0 && wait <= REMINDER_MAX_WAIT ? wait : 0
}

/** Le texte de la notification : une invitation, jamais un reproche. */
export function reminderText(dogName: string): { title: string; body: string } {
  const name = dogName.trim() || 'votre chien'
  return { title: `Un moment avec ${name}\u00a0?`, body: 'Sa mission de 3\u00a0minutes, ou un mot dans son journal.' }
}

/** Clé VAPID publique (base64 « URL ») → octets, pour créer l’abonnement push. */
export function vapidKeyBytes(key: string): Uint8Array {
  const base64 = (key + '='.repeat((4 - (key.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0))
}
