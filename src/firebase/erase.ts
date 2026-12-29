import { collection, deleteDoc, doc, getDocFromServer, getDocsFromServer, query, where, writeBatch, type DocumentReference } from 'firebase/firestore'
import { db } from './app'
import { accountDoc, selfUid, userCol, userDoc } from './paths'

/** Toutes les collections d’un compte, sous users/{uid}/… */
export const USER_COLLECTIONS = ['dog', 'events', 'weights', 'entries', 'documents', 'sessions', 'exposures', 'bossProgress', 'places', 'xpLog', 'quests', 'dailyQuest', 'push', 'routes', 'exploration', 'fog', 'fog25', 'communes', 'walks', 'bones', 'inventory', 'files', 'journal', 'private']

// Pendant la suppression du compte, l’app ne doit pas recréer un profil vide en voyant le sien disparaître.
let closing = false
export const isClosingAccount = () => closing
export const setClosingAccount = (value: boolean) => {
  closing = value
}

/** Firestore limite un lot à 500 écritures. */
const BATCH_SIZE = 400

async function deleteAll(refs: DocumentReference[]): Promise<void> {
  for (let i = 0; i < refs.length; i += BATCH_SIZE) {
    const batch = writeBatch(db)
    for (const ref of refs.slice(i, i + BATCH_SIZE)) batch.delete(ref)
    await batch.commit()
  }
}

/**
 * Ce que le compte a laissé hors de users/{uid} : les liens « Suivre » (balades partagées en direct), les proches qui
 * regardent, les invitations et ses semaines du test privé. À faire avant d’effacer `private`, qui garde les jetons des partages.
 */
async function eraseShared(): Promise<void> {
  // T-139 : ses semaines du test privé, seulement s’il les partage.
  if ((await getDocFromServer(userDoc('dog', 'billy'))).data()?.testConsent?.startedOn) await deleteDoc(doc(db, 'testWeeks', selfUid()))
  const shares: unknown = (await getDocFromServer(userDoc('private', 'live'))).data()?.liveShares
  const tokens = Array.isArray(shares) ? shares.map((s: { token?: unknown }) => s.token).filter((t): t is string => typeof t === 'string') : []
  // Un par un : un partage déjà effacé est refusé par les règles, et ferait échouer tout un lot.
  for (const token of tokens) {
    const live = doc(db, 'live', token)
    if ((await getDocFromServer(live)).exists()) await deleteDoc(live)
  }
  for (const name of ['viewers', 'invites']) {
    await deleteAll((await getDocsFromServer(query(collection(db, name), where('owner', '==', selfUid())))).docs.map((d) => d.ref))
  }
}

/**
 * Supprime tout ce que le compte a enregistré : profil, calendrier, carnet, progression, photos et documents
 * (y compris les morceaux de PDF). Lu sur le serveur pour ne rien oublier. Demande du réseau.
 */
export async function eraseUserData(): Promise<void> {
  await eraseShared()
  for (const name of USER_COLLECTIONS) {
    const snap = await getDocsFromServer(userCol(name))
    if (name === 'files') {
      for (const file of snap.docs) {
        const chunks = await getDocsFromServer(collection(file.ref, 'chunks'))
        await deleteAll(chunks.docs.map((d) => d.ref))
      }
    }
    await deleteAll(snap.docs.map((d) => d.ref))
  }
  // Le document du compte lui-même (compteur d’espace).
  await deleteDoc(accountDoc())
}
