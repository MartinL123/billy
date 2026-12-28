// T-140 : lire et écrire toute la base Firestore, depuis l'ordinateur de Martin ou dans les émulateurs.
// Sans dépendance : l'API REST de Firestore et une clé de service. La clé passe outre firestore.rules : elle reste dans
// ~/Flair-sauvegardes/cle.json, jamais dans le dépôt (public) ni dans une discussion.
import { createSign } from 'node:crypto'
import { chmodSync, existsSync, readFileSync, realpathSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

export const VRAI_PROJET = 'billy-suivi-chien'
export const DOSSIER = process.env.FLAIR_SAUVEGARDES || join(homedir(), 'Flair-sauvegardes')
const CLE = join(DOSSIER, 'cle.json')

/** Une erreur à montrer telle quelle, sans détail technique. */
export class Stop extends Error {}

/** Lance une commande ; une erreur prévue s'affiche en une phrase. */
export async function lancer(commande) {
  try {
    await commande()
  } catch (error) {
    console.error(error instanceof Stop ? `\n${error.message}` : error)
    process.exitCode = 1
  }
}

/** Le dépôt est public : ni clé ni copie dans un dossier suivi par git (liens symboliques compris). */
export function horsDepot(chemin) {
  let dossier = resolve(chemin)
  while (!existsSync(dossier)) dossier = dirname(dossier)
  for (dossier = realpathSync(dossier); ; dossier = dirname(dossier)) {
    if (existsSync(join(dossier, '.git'))) throw new Stop(`${chemin} est dans un dépôt git : choisir un dossier en dehors, les données sont privées.`)
    if (dirname(dossier) === dossier) return
  }
}

const base64url = (value) => Buffer.from(value).toString('base64url')

function lireCle() {
  if (!existsSync(CLE)) throw new Stop(`Il manque la clé : ${CLE}\nLa marche à suivre est dans docs/setup/sauvegarde.md.`)
  horsDepot(CLE)
  chmodSync(CLE, 0o600)
  const cle = JSON.parse(readFileSync(CLE, 'utf8'))
  if (cle.project_id !== VRAI_PROJET) throw new Stop(`Cette clé est celle du projet « ${cle.project_id} », pas de ${VRAI_PROJET}.`)
  return cle
}

/** Un jeton d'accès d'une heure, redemandé avant sa fin. */
function jetonGoogle() {
  const cle = lireCle()
  let jeton
  let fin = 0
  return async () => {
    if (Date.now() < fin) return jeton
    const now = Math.floor(Date.now() / 1000)
    const scope = 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit'
    const texte = `${base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${base64url(JSON.stringify({ iss: cle.client_email, scope, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }))}`
    const signature = createSign('RSA-SHA256').update(texte).sign(cle.private_key, 'base64url')
    const response = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${texte}.${signature}` }) })
    const body = await response.json()
    if (!response.ok) throw new Stop(`Google refuse la clé (${body.error_description ?? body.error}). En créer une nouvelle : docs/setup/sauvegarde.md.`)
    jeton = body.access_token
    fin = Date.now() + 50 * 60_000
    return jeton
  }
}

/** La base visée : la vraie, ou celle des émulateurs (`npm run emulators`). */
export function base({ emulateur }) {
  const projet = emulateur ? process.env.FLAIR_PROJET_EMULATEUR || 'demo-billy' : VRAI_PROJET
  const jeton = emulateur ? async () => 'owner' : jetonGoogle()
  const firestore = emulateur ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com'
  const comptes = emulateur ? 'http://127.0.0.1:9099/identitytoolkit.googleapis.com' : 'https://identitytoolkit.googleapis.com'
  const racine = `projects/${projet}/databases/(default)/documents`

  async function appeler(url, corps) {
    for (let essai = 1; ; essai++) {
      let response
      try {
        response = await fetch(url, {
          method: corps ? 'POST' : 'GET',
          headers: { Authorization: `Bearer ${await jeton()}`, 'Content-Type': 'application/json' },
          body: corps && JSON.stringify(corps),
        })
        if (response.ok) return await response.json()
      } catch (error) {
        if (error instanceof Stop) throw error
        if (essai === 4) throw new Stop(emulateur ? 'Émulateurs injoignables : lancer « npm run emulators » dans un autre terminal.' : 'Pas de réseau, ou Google ne répond pas.')
      }
      if (response && !response.ok) {
        const message = (await response.text()).slice(0, 500)
        if (response.status === 429) throw new Stop('Le quota gratuit du jour est atteint. Réessayer demain, après 9 h.')
        if (response.status < 500 || essai === 4) throw new Error(`Google répond ${response.status} : ${message}`)
      }
      await new Promise((done) => setTimeout(done, 500 * 2 ** essai))
    }
  }

  const tout = { from: [{ allDescendants: true }] }
  return {
    projet,

    /** Le nombre de documents, toutes collections comprises (une lecture facturée pour 1 000). */
    async compter() {
      const [reponse] = await appeler(`${firestore}/v1/${racine}:runAggregationQuery`, { structuredAggregationQuery: { structuredQuery: tout, aggregations: [{ alias: 'n', count: {} }] } })
      return Number(reponse.result.aggregateFields.n.integerValue)
    },

    /** Tous les documents de la base, tels qu'ils étaient au même instant : une lecture par document. */
    async *documents() {
      const parPage = 40
      // L'heure du serveur à la première page, reprise pour les suivantes (l'horloge de l'ordinateur peut être fausse).
      let readTime
      for (let dernier; ; ) {
        const page = await appeler(`${firestore}/v1/${racine}:runQuery`, {
          ...(readTime && { readTime }),
          structuredQuery: {
            ...tout,
            orderBy: [{ field: { fieldPath: '__name__' } }],
            limit: parPage,
            ...(dernier && { startAt: { values: [{ referenceValue: dernier }], before: false } }),
          },
        })
        readTime ??= page[0]?.readTime
        const docs = page.flatMap((ligne) => (ligne.document ? [ligne.document] : []))
        for (const doc of docs) yield { chemin: doc.name.slice(racine.length + 1), fields: doc.fields ?? {} }
        if (docs.length < parPage) return
        dernier = docs.at(-1).name
      }
    },

    /** Écrit un paquet de documents. Sans `ecraser`, un document qui existe déjà n'est pas touché. */
    async ecrire(docs, { ecraser }) {
      const writes = docs.map((doc) => ({ update: { name: `${racine}/${doc.chemin}`, fields: doc.fields }, ...(!ecraser && { currentDocument: { exists: false } }) }))
      const { status } = await appeler(`${firestore}/v1/${racine}:batchWrite`, { writes })
      const DEJA_LA = 6
      const refus = status.find((s) => s.code && s.code !== DEJA_LA)
      if (refus) throw new Error(`Écriture refusée : ${refus.message}`)
      return status.filter((s) => !s.code).length
    },

    /** Les comptes (identifiant, e-mail, date), sans aucun mot de passe, même chiffré. */
    async comptes() {
      const liste = []
      for (let suite = ''; ; ) {
        const page = await appeler(`${comptes}/v1/projects/${projet}/accounts:batchGet?maxResults=500${suite && `&nextPageToken=${encodeURIComponent(suite)}`}`)
        const users = page.users ?? []
        liste.push(...users.map((u) => ({ uid: u.localId, email: u.email, creeLe: new Date(Number(u.createdAt)).toISOString() })))
        suite = page.nextPageToken
        if (!suite || !users.length) return liste
      }
    },
  }
}
