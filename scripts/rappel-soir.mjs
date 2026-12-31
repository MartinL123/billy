// Le rappel du soir (T-143), lancé par .github/workflows/rappel-soir.yml : une notification au plus par jour et par
// appareil, entre 18 h et 22 h, et rien si une mission, un souvenir ou un repos est déjà noté aujourd'hui.
//
// `npm install` de la tâche fixe web-push 4, qui n’a pas d’export par défaut (d’où `import *`).
// Secrets attendus : FIREBASE_SERVICE_ACCOUNT (JSON du compte de service), VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY.
import { cert, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
import * as webpush from 'web-push'
import { isDue, localParts, minutesToWait, reminderText, REMINDER_TIME_ZONE } from '../src/lib/reminder.ts'

const { FIREBASE_SERVICE_ACCOUNT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env
if (!FIREBASE_SERVICE_ACCOUNT || !VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
  console.log('Rappel du soir non configuré (secrets manquants) : rien à faire.')
  process.exit(0)
}

initializeApp({ credential: cert(JSON.parse(FIREBASE_SERVICE_ACCOUNT)) })
const db = getFirestore()
webpush.setVapidDetails(VAPID_SUBJECT || 'https://martinl123.github.io/billy/', VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

let devices = await db.collectionGroup('push').get()
const wanted = () => devices.docs.filter((d) => d.data().daily === true).length

// Un passage automatique arrivé un peu tôt attend 18 h, puis relit tout : la journée a pu être notée entre-temps.
const wait = process.env.GITHUB_EVENT_NAME === 'schedule' && wanted() ? minutesToWait(new Date()) : 0
if (wait) {
  console.log(`Il est trop tôt : envoi dans ${wait} min.`)
  await new Promise((resolve) => setTimeout(resolve, wait * 60_000))
  devices = await db.collectionGroup('push').get()
}
const now = new Date()
let sent = 0
let failed = 0

for (const device of devices.docs) {
  const settings = device.data()
  const user = device.ref.parent.parent
  if (!user || !settings.subscription || !isDue(settings, now)) continue
  const today = localParts(now, settings.timeZone || REMINDER_TIME_ZONE).date

  // La journée est déjà notée : pas de rappel ce soir.
  const [noted, quest] = await Promise.all([user.collection('entries').where('date', '==', today).limit(1).get(), user.collection('dailyQuest').doc(today).get()])
  if (noted.empty && quest.data()?.done !== true) {
    const dog = (await user.collection('dog').doc('billy').get()).data()
    try {
      // Au plus 3 h chez Apple ou Google : un téléphone éteint ne reçoit pas le rappel d'hier.
      await webpush.sendNotification(settings.subscription, JSON.stringify(reminderText(dog?.name ?? '')), { TTL: 3 * 3600 })
      sent++
    } catch (error) {
      // Un abonnement expiré ou coupé est supprimé ; une autre panne laisse sa chance au prochain passage.
      if (error.statusCode === 404 || error.statusCode === 410) await device.ref.delete()
      else {
        failed++
        console.error('Envoi impossible', error.statusCode ?? error.message)
      }
      continue
    }
  }
  await device.ref.update({ lastSent: today })
}

console.log(`${devices.size} appareil(s), ${wanted()} avec le rappel allumé, ${sent} notification(s) envoyée(s), ${failed} échec(s).`)
if (failed) process.exitCode = 1
