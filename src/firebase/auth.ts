import { createUserWithEmailAndPassword, deleteUser, updatePassword, EmailAuthProvider, onAuthStateChanged, reauthenticateWithCredential, reload, sendEmailVerification, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, type User } from 'firebase/auth'
import { FirebaseError } from 'firebase/app'
import { auth } from './app'

export type { User }

export const watchUser = (onUser: (user: User | null) => void) => onAuthStateChanged(auth, onUser)

export const signIn = (email: string, password: string) => signInWithEmailAndPassword(auth, email.trim(), password)

let selfMade = false
/** Ce compte vient d’être créé ici : son mot de passe a été choisi, pas donné (l’accueil ne propose pas de le changer). */
export const isSelfMade = () => selfMade

/** Créer son compte soi-même. Firebase connecte tout de suite ; le profil vide est préparé ensuite (`ensureProfile`). */
export async function signUp(email: string, password: string): Promise<void> {
  selfMade = true
  try {
    const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password)
    // Une adresse mal tapée rendrait le compte irrécupérable. L’envoi ne bloque pas l’entrée : le profil le repropose.
    sendEmailVerification(user).catch(() => undefined)
  } catch (error) {
    selfMade = false
    throw error
  }
}

/** L’adresse du compte connecté est-elle confirmée ? Relu au serveur ; sans réseau, ce que l’appareil sait. */
export async function emailConfirmed(): Promise<boolean> {
  const user = auth.currentUser
  if (!user) return true
  if (!user.emailVerified) await reload(user).catch(() => undefined)
  return user.emailVerified
}

export async function resendConfirmation(): Promise<void> {
  if (auth.currentUser) await sendEmailVerification(auth.currentUser)
}

export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email.trim())

export const logOut = () => {
  selfMade = false
  return signOut(auth)
}

/** L’e-mail du compte connecté (pour le trousseau iCloud, R-067). */
export const currentEmail = () => auth.currentUser?.email ?? ''

/**
 * Vérifie le mot de passe avant une action sensible (suppression du compte).
 * Firebase demande une connexion récente pour supprimer un compte.
 */
export async function confirmPassword(password: string): Promise<void> {
  const user = auth.currentUser
  if (!user?.email) throw new Error('Aucun compte connecté.')
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
}

/** Changer son mot de passe : l’ancien est vérifié d’abord. */
export async function changePassword(current: string, next: string): Promise<void> {
  await confirmPassword(current)
  if (auth.currentUser) await updatePassword(auth.currentUser, next)
}

export const MIN_PASSWORD = 8

/** Supprime le compte lui-même. Les données doivent déjà avoir été supprimées. */
export async function deleteAccount(): Promise<void> {
  if (auth.currentUser) await deleteUser(auth.currentUser)
  selfMade = false
}

export interface AuthMessage {
  field: 'email' | 'password'
  text: string
}

/** `signedIn` : on revérifie le mot de passe d’un compte connecté, l’e-mail ne peut donc pas être en cause. */
export function authErrorMessage(error: unknown, signedIn = false): AuthMessage {
  const code = error instanceof FirebaseError ? error.code : ''
  switch (code) {
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return { field: 'email', text: "Cette adresse e-mail n’est pas valide." }
    case 'auth/missing-password':
      return { field: 'password', text: 'Entrez votre mot de passe.' }
    // Firebase ne dit plus lequel des deux est faux (R-067) : on ne l’affirme pas non plus.
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return { field: 'password', text: signedIn ? 'Mot de passe incorrect. Réessayez.' : 'E-mail ou mot de passe incorrect.' }
    case 'auth/too-many-requests':
      return { field: 'password', text: 'Trop de tentatives. Patientez quelques minutes avant de réessayer.' }
    case 'auth/network-request-failed':
      return { field: 'password', text: 'Pas de réseau. La première connexion a besoin d’Internet.' }
    case 'auth/weak-password':
      return { field: 'password', text: 'Mot de passe trop court : 8 caractères au moins.' }
    case 'auth/email-already-in-use':
      return { field: 'email', text: 'Un compte existe déjà avec cette adresse. Connectez-vous.' }
    // Créations fermées dans la console Firebase.
    case 'auth/operation-not-allowed':
    case 'auth/admin-restricted-operation':
      return { field: 'email', text: 'La création de compte est fermée pour le moment.' }
    case 'auth/requires-recent-login':
      return { field: 'password', text: 'Par sécurité, reconnectez-vous puis réessayez.' }
    case 'auth/user-disabled':
      return { field: 'email', text: 'Ce compte est désactivé.' }
    default:
      return { field: 'password', text: 'Connexion impossible. Réessayez dans un instant.' }
  }
}
