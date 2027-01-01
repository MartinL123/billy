// T-159 : prend la place de `firebase/auth` et de `firebase/app` dans la démo sans compte. Un seul maître, inventé, déjà
// entré ; aucune fonction ne parle à un serveur. Les réglages de compte ne sont pas montrés dans la démo.

export const DEMO_UID = 'demo'

export interface User {
  uid: string
  email: string
  emailVerified: boolean
  metadata: { creationTime?: string }
}

const user: User = { uid: DEMO_UID, email: '', emailVerified: true, metadata: {} }
const auth = { currentUser: user, languageCode: 'fr' }

export class FirebaseError extends Error {
  code = ''
}
export const initializeApp = () => ({})
export const getAuth = () => auth
export const initializeAuth = getAuth
export const indexedDBLocalPersistence = undefined
export const connectAuthEmulator = () => undefined
export function onAuthStateChanged(_auth: unknown, onUser: (user: User | null) => void): () => void {
  let listening = true
  queueMicrotask(() => listening && onUser(user))
  return () => {
    listening = false
  }
}

const closed = async (): Promise<never> => {
  throw new Error('Pas de compte dans la démo')
}
export const createUserWithEmailAndPassword = closed
export const signInWithEmailAndPassword = closed
export const reauthenticateWithCredential = closed
export const sendEmailVerification = closed
export const sendPasswordResetEmail = closed
export const updatePassword = closed
export const deleteUser = closed
export const reload = closed
export const signOut = closed
export const EmailAuthProvider = { credential: () => undefined }
