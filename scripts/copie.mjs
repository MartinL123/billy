// T-140 : le fichier d'une sauvegarde. Un seul fichier compressé, une ligne JSON par document :
// d'abord l'en-tête (date, projet, comptes), puis les documents, puis une ligne de fin avec leur nombre.
// Les valeurs restent au format de Firestore : photos et PDF (octets), dates et nombres reviennent à l'identique.
import { createReadStream, createWriteStream } from 'node:fs'
import { createInterface } from 'node:readline'
import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { createGunzip, createGzip } from 'node:zlib'
import { Stop } from './firestore-admin.mjs'

export const NOM = /^flair-\d{4}-\d{2}-\d{2}-\d{2}h\d{2}\.jsonl\.gz$/

export async function ecrireCopie(fichier, entete, documents) {
  let total = 0
  async function* lignes() {
    yield `${JSON.stringify({ format: 1, ...entete })}\n`
    for await (const doc of documents) {
      total++
      yield `${JSON.stringify(doc)}\n`
    }
    yield `${JSON.stringify({ fin: total })}\n`
  }
  await pipeline(Readable.from(lignes()), createGzip(), createWriteStream(fichier, { mode: 0o600, flags: 'wx' }))
  return total
}

/** Lit une copie ligne à ligne et vérifie qu'elle est entière. Renvoie l'en-tête et le nombre de documents. */
export async function lireCopie(fichier, chaqueDocument = async () => {}) {
  let entete
  let total = 0
  let fin
  const source = createReadStream(fichier)
  const texte = createGunzip()
  source.on('error', (error) => texte.destroy(error))
  try {
    for await (const ligne of createInterface({ input: source.pipe(texte), crlfDelay: Infinity })) {
      const valeur = JSON.parse(ligne)
      if (!entete) entete = valeur
      else if ('fin' in valeur) fin = valeur.fin
      else {
        total++
        await chaqueDocument(valeur, entete)
      }
    }
  } catch (error) {
    if (error instanceof Stop) throw error
    throw new Stop(`Copie illisible : ${fichier} (${error.message})`)
  }
  if (entete?.format !== 1 || fin !== total) throw new Stop(`Copie incomplète : ${fichier}`)
  return { entete, total }
}
