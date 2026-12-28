import { doc, getDocFromServer } from 'firebase/firestore'
import { db } from './app'

/**
 * App de test privée (T-127) : ce compte est-il sur la liste des testeurs (testeurs/{uid}, tenue par Martin dans la
 * console) ? Sert seulement à expliquer un refus : la vraie barrière est firestore.rules, qui refuse tout aux autres.
 * Sans réponse du serveur (hors ligne, règles pas encore publiées), on ne bloque pas l’écran.
 */
export async function isRefused(uid: string): Promise<boolean> {
  try {
    return !(await getDocFromServer(doc(db, 'testeurs', uid))).exists()
  } catch {
    return false
  }
}
