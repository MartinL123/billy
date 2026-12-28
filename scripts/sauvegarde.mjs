// T-140 : copie toute la base (textes, photos, documents) dans un fichier de l'ordinateur. Elle ne modifie rien en ligne.
// Usage : npm run sauvegarde (la vraie base), npm run sauvegarde -- --emulateur. Voir docs/setup/sauvegarde.md.
import { mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { ecrireCopie, lireCopie, NOM } from './copie.mjs'
import { base, DOSSIER, horsDepot, lancer, Stop } from './firestore-admin.mjs'

/** La moitié des 50 000 lectures gratuites du jour : l'app garde l'autre. */
const LECTURES_MAX = 25_000
const JOURS_GARDES = 30

const deux = (n) => String(n).padStart(2, '0')

await lancer(async () => {
  const { values } = parseArgs({ options: { emulateur: { type: 'boolean', default: false } } })
  horsDepot(DOSSIER)
  mkdirSync(DOSSIER, { recursive: true, mode: 0o700 })
  const source = base(values)

  const prevu = await source.compter()
  if (!prevu) throw new Stop('La base est vide : rien à copier.')
  if (prevu > LECTURES_MAX) throw new Stop(`${prevu} documents à lire : trop pour le quota gratuit du jour (${LECTURES_MAX} au plus ici). Voir docs/setup/sauvegarde.md.`)
  console.log(`${prevu} documents à copier depuis ${source.projet}…`)

  const d = new Date()
  const nom = `flair-${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}-${deux(d.getHours())}h${deux(d.getMinutes())}.jsonl.gz`
  const fichier = join(DOSSIER, nom)
  const enCours = `${fichier}.en-cours`
  rmSync(enCours, { force: true })
  const comptes = await source.comptes()
  try {
    await ecrireCopie(enCours, { projet: source.projet, faiteLe: d.toISOString(), comptes }, source.documents())
    // Relue en entier avant d'être annoncée : une copie abîmée ne compte pas.
    const { total } = await lireCopie(enCours)
    renameSync(enCours, fichier)
    console.log(`\nSauvegarde faite et relue : ${total} documents, ${comptes.length} compte(s), ${(statSync(fichier).size / 1e6).toFixed(1).replace('.', ',')} Mo.\n${fichier}`)
  } catch (error) {
    rmSync(enCours, { force: true })
    throw error
  }

  // Les données d'un compte supprimé ne doivent pas rester pour toujours dans de vieilles copies. Les 2 dernières restent.
  const copies = readdirSync(DOSSIER).filter((f) => NOM.test(f)).sort()
  for (const ancienne of copies.slice(0, -2)) {
    if (Date.now() - statSync(join(DOSSIER, ancienne)).mtimeMs < JOURS_GARDES * 86_400_000) continue
    rmSync(join(DOSSIER, ancienne))
    console.log(`Copie de plus de ${JOURS_GARDES} jours effacée : ${ancienne}`)
  }
})
