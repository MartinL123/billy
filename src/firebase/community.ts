import { Bytes, collection, deleteDoc, doc, getDocFromServer, getDocs, onSnapshot, query, setDoc, where, writeBatch } from 'firebase/firestore'
import type { BoneWithId } from '../lib/bones'
import type { CalmLevel, CalmSlot, SpotCategory } from '../lib/community'
import type { ISODate } from '../lib/dates'
import { db } from './app'
import { send, uid } from './paths'

// Données communes de la meute : community/meute/… Lisibles par tout compte connecté de l’app ;
// chacun ne modifie que ce qu’il a créé (firestore.rules). Jamais d’heure, jamais de position en direct.

export const packCol = (name: string) => collection(db, 'community', 'meute', name)
export const packDoc = (name: string, id: string) => doc(db, 'community', 'meute', name, id)

/** community/meute/members/{uid} : le profil public d’un chien (ni santé, ni documents, ni Carnet). */
export interface Member {
  dogName: string
  breed?: string
  birthDate?: ISODate
  level: number
  /** Étapes acquises par compétence, pour ses badges. */
  badges: Record<string, number>
  color: string
  /** Miniature de sa photo (copie légère, la photo d’origine reste privée). */
  thumb?: Bytes
  photoFileId?: string
  updatedAt: string
}

export interface Spot {
  name: string
  category: SpotCategory
  lat: number
  lng: number
  info: string[]
  createdBy: string
  createdAt: string
  /** T-088 : la photo du spot, une miniature de 400 px (optionnelle ; les anciens spots n’en ont pas). */
  photo?: Bytes
}

export interface Mark {
  spotId: string
  uid: string
  dogName: string
  /** Le jour seulement, jamais l’heure. */
  date: ISODate
}

/**
 * community/meute/spots/{id}/calm/{uid} : l’avis de calme d’un membre et, depuis T-088, son conseil (texte court,
 * signé du nom du chien). Un conseil peut exister sans avis : `level` et `slot` sont donc optionnels en lecture.
 */
export interface CalmVote {
  level?: CalmLevel
  slot?: CalmSlot
  date: ISODate
  tip?: string
  dogName?: string
}

export interface FeedItem {
  uid: string
  dogName: string
  text: string
  date: ISODate
  skills?: string[]
  /** Miniature (400 px) de la première photo, si le maître la partage. */
  photo?: Bytes
}

export interface ChallengeRow {
  dogName: string
  color: string
  /** Jours de la semaine où la mission a été faite. */
  days: ISODate[]
}

export type WithId<T> = T & { id: string }
const listen = <T>(name: string, onData: (items: WithId<T>[]) => void) =>
  onSnapshot(packCol(name), (snap) => onData(snap.docs.map((d) => ({ ...(d.data() as T), id: d.id }))), () => undefined)

export const watchMembers = (onData: (items: WithId<Member>[]) => void) => listen<Member>('members', onData)
export const watchSpots = (onData: (items: WithId<Spot>[]) => void) => listen<Spot>('spots', onData)
export const watchMarks = (onData: (items: WithId<Mark>[]) => void) => listen<Mark>('marks', onData)
export const watchFeed = (onData: (items: WithId<FeedItem>[]) => void) => listen<FeedItem>('feed', onData)
export const watchCalm = (spotId: string, onData: (items: WithId<CalmVote>[]) => void) =>
  onSnapshot(collection(db, 'community', 'meute', 'spots', spotId, 'calm'), (snap) => onData(snap.docs.map((d) => ({ ...(d.data() as CalmVote), id: d.id }))), () => undefined)

export function saveMember(member: Member): void {
  send(setDoc(packDoc('members', uid()), member))
}

/** Un nouveau spot : un lieu public, jamais un domicile. Renvoie son identifiant. */
export function addSpot(spot: Omit<Spot, 'createdBy' | 'createdAt'>): string {
  const ref = doc(packCol('spots'))
  send(setDoc(ref, { ...spot, createdBy: uid(), createdAt: new Date().toISOString() } satisfies Spot))
  return ref.id
}

/** L’avis de calme ; fusionné, pour garder le conseil déjà laissé. */
export function voteCalm(spotId: string, vote: { level: CalmLevel; slot: CalmSlot; date: ISODate }): void {
  send(setDoc(doc(db, 'community', 'meute', 'spots', spotId, 'calm', uid()), vote, { merge: true }))
}

/** Un conseil pour la meute (T-088) : un par membre et par spot, le dernier remplace le précédent. */
export function saveTip(spotId: string, tip: { tip: string; dogName: string; date: ISODate }): void {
  send(setDoc(doc(db, 'community', 'meute', 'spots', spotId, 'calm', uid()), tip, { merge: true }))
}

/** Marquer un spot : la marque (une par spot et par jour) et ses os, en une seule écriture. */
export function markSpot(id: string, mark: Mark, gain: BoneWithId): void {
  const batch = writeBatch(db)
  batch.set(packDoc('marks', id), mark)
  batch.set(doc(db, 'users', uid(), 'bones', gain.id), { date: gain.date, amount: gain.amount, reason: gain.reason, refId: gain.refId })
  send(batch.commit())
}

/**
 * Retirer un spot de sa carte : ses marques partent ; s’il l’a créé, le spot part aussi (pour toute la meute).
 * Les os gagnés restent.
 */
export function removeSpot(spot: WithId<Spot>, myMarkIds: string[]): void {
  const batch = writeBatch(db)
  for (const id of myMarkIds) batch.delete(packDoc('marks', id))
  if (spot.createdBy === uid()) batch.delete(packDoc('spots', spot.id))
  send(batch.commit())
}

const feedId = (entryId: string) => `${uid()}_${entryId}`

/** Le moment est-il partagé avec la meute ? (en direct) */
export const watchShared = (entryId: string, onData: (shared: boolean) => void) =>
  onSnapshot(packDoc('feed', feedId(entryId)), (snap) => onData(snap.exists()), () => onData(false))

/** Retirer un moment partagé (« Vous pourrez le retirer »). */
export function unshareMoment(entryId: string): void {
  send(deleteDoc(packDoc('feed', feedId(entryId))))
}

export function shareMoment(entryId: string, item: Omit<FeedItem, 'uid'>): void {
  send(setDoc(packDoc('feed', feedId(entryId)), { ...item, uid: uid() } satisfies FeedItem))
}

/** Les semaines où les défis de la meute ont existé (gelés depuis, T-072) : les règles ne permettent pas de les lister. */
const CHALLENGE_WEEKS = ['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26', '2026-11-02']

/**
 * Supprimer un compte retire de la meute ses marques, ses moments partagés, ses avis, ses lignes de défi, puis son
 * profil. Le profil en dernier : c’est lui qui donne accès à la meute (firestore.rules, T-126), un nouvel essai après
 * une coupure reprend donc là où on s’était arrêté. Un compte qui n’a jamais été dans la meute n’a rien à retirer.
 */
export async function leavePack(me: string): Promise<void> {
  if (!(await getDocFromServer(packDoc('members', me))).exists()) return
  const mine = async (name: string) => (await getDocs(query(packCol(name), where('uid', '==', me)))).docs.map((d) => d.ref)
  const refs = [...(await mine('marks')), ...(await mine('feed'))]
  for (const spot of (await getDocs(packCol('spots'))).docs) refs.push(doc(db, 'community', 'meute', 'spots', spot.id, 'calm', me))
  for (const week of CHALLENGE_WEEKS) refs.push(doc(db, 'community', 'meute', 'challenges', week, 'rows', me))
  for (const ref of refs) await deleteDoc(ref)
  await deleteDoc(packDoc('members', me))
}
