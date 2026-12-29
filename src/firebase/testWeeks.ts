import { arrayUnion, collection, deleteDoc, deleteField, doc, getDocsFromServer, setDoc, updateDoc } from 'firebase/firestore'
import { auth, db } from './app'
import { selfUid, send, userDoc, viewedOwnerUid } from './paths'
import { todayISO, type ISODate } from '../lib/dates'
import { testWeek, type Tester } from '../lib/testWeeks'

// T-139 : testWeeks/{uid}, le seul document qu’un testeur partage avec Martin, et seulement après son accord.

const testDoc = () => doc(db, 'testWeeks', selfUid())

let startedOn: ISODate | undefined
/** Les semaines déjà envoyées depuis l’ouverture : une écriture par semaine suffit. */
let sent = new Set<number>()

/** L’accord lu dans le profil ; rien tant que la personne n’a pas dit oui. */
export function followTest(from: ISODate | undefined): void {
  if (from !== startedOn) sent = new Set()
  startedOn = from
}

/** Une chose vient d’être notée : la semaine en cours devient active. */
export function markActiveWeek(day: ISODate): void {
  const email = auth.currentUser?.email
  const week = startedOn && testWeek(startedOn, day)
  if (!email || !startedOn || !week || sent.has(week) || viewedOwnerUid()) return
  sent.add(week)
  send(setDoc(testDoc(), { email, startedOn, weeks: arrayUnion(week) }, { merge: true }))
}

/** Oui : le testeur apparaît dans la liste, sans semaine active pour l’instant. */
export function joinTest(): void {
  const email = auth.currentUser?.email
  if (!email || viewedOwnerUid()) return
  const today = todayISO()
  send(setDoc(testDoc(), { email, startedOn: today, weeks: [] } satisfies Tester))
  send(updateDoc(userDoc('dog', 'billy'), { testConsent: { answeredOn: today, startedOn: today } }))
}

/** Non, ou accord retiré : ce qui était partagé est effacé. */
export function leaveTest(joined: boolean): void {
  if (viewedOwnerUid()) return
  followTest(undefined)
  if (joined) send(deleteDoc(testDoc()))
  send(updateDoc(userDoc('dog', 'billy'), { 'testConsent.answeredOn': todayISO(), 'testConsent.startedOn': deleteField() }))
}

/** La liste, pour Martin seul : refusée par firestore.rules à tout autre compte. */
export async function readTesters(): Promise<Tester[]> {
  const snap = await getDocsFromServer(collection(db, 'testWeeks'))
  return snap.docs.map((d) => d.data() as Tester).sort((a, b) => a.startedOn.localeCompare(b.startedOn) || a.email.localeCompare(b.email))
}
