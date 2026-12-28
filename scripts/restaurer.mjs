// T-140 : remet une copie en place. Par défaut dans les ÉMULATEURS, et seulement ce qui manque.
// Usage : npm run restaurer -- [fichier] [--compte e-mail] [--ecraser] [--vrai]. Voir docs/setup/sauvegarde.md.
import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { parseArgs } from 'node:util'
import { lireCopie, NOM } from './copie.mjs'
import { base, DOSSIER, lancer, Stop, VRAI_PROJET } from './firestore-admin.mjs'

/** La moitié des 20 000 écritures gratuites du jour. */
const ECRITURES_MAX = 10_000
/** Un envoi à Firestore : 10 Mo au plus. */
const PAQUET_OCTETS = 8_000_000
const PAQUET_DOCS = 200

function derniereCopie() {
  const copies = existsSync(DOSSIER) ? readdirSync(DOSSIER).filter((f) => NOM.test(f)).sort() : []
  if (!copies.length) throw new Stop(`Aucune copie dans ${DOSSIER}.`)
  return join(DOSSIER, copies.at(-1))
}

await lancer(async () => {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { vrai: { type: 'boolean', default: false }, ecraser: { type: 'boolean', default: false }, compte: { type: 'string' } },
  })
  const fichier = positionals[0] ? resolve(positionals[0]) : derniereCopie()

  // Premier passage, sans rien écrire : la copie est entière, et on sait ce qu'elle va remettre.
  let choisis = 0
  let uid
  const garde = (doc) => !uid || doc.chemin === `users/${uid}` || doc.chemin.startsWith(`users/${uid}/`)
  const { entete } = await lireCopie(fichier, async (doc, tete) => {
    if (values.compte && !uid) {
      uid = tete.comptes.find((c) => c.email === values.compte || c.uid === values.compte)?.uid
      if (!uid) throw new Stop(`Pas de compte « ${values.compte} » dans cette copie.`)
    }
    if (garde(doc)) choisis++
  })
  if (!choisis) throw new Stop('Rien à remettre pour ce choix.')
  if (values.vrai && choisis > ECRITURES_MAX) throw new Stop(`${choisis} documents : trop pour les écritures gratuites du jour (${ECRITURES_MAX} au plus ici). Remettre un compte à la fois avec --compte.`)

  const cible = base({ emulateur: !values.vrai })
  console.log(`Copie du ${new Date(entete.faiteLe).toLocaleString('fr-FR')} : ${choisis} documents vers ${values.vrai ? `la VRAIE base (${cible.projet})` : `les émulateurs (${cible.projet})`}.`)
  console.log(values.ecraser ? 'Les documents déjà là seront REMPLACÉS par ceux de la copie.' : 'Seuls les documents qui manquent seront remis ; les autres ne changent pas.')
  if (values.vrai) {
    const question = createInterface({ input: process.stdin, output: process.stdout })
    const reponse = await question.question(`Pour confirmer, taper ${VRAI_PROJET} : `)
    question.close()
    if (reponse.trim() !== VRAI_PROJET) throw new Stop('Annulé, rien n’a changé.')
  }

  let paquet = []
  let octets = 0
  let remis = 0
  const envoyer = async () => {
    if (paquet.length) remis += await cible.ecrire(paquet, values)
    paquet = []
    octets = 0
  }
  await lireCopie(fichier, async (doc) => {
    if (!garde(doc)) return
    const taille = JSON.stringify(doc).length
    if (paquet.length === PAQUET_DOCS || octets + taille > PAQUET_OCTETS) await envoyer()
    paquet.push(doc)
    octets += taille
  })
  await envoyer()
  console.log(`\nTerminé : ${remis} documents remis, ${choisis - remis} déjà là et laissés tels quels.`)
})
