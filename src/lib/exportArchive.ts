// T-140 : « Exporter mes données » donne tout ce que le compte a écrit, photos et documents compris, dans un .zip :
// souvenirs.txt (à lire), photos/, documents/, donnees.json (tout, pour un autre logiciel) et mesure.json (T-065 :
// sans texte ni lieu, le seul à donner pour mesurer l’usage).
import { formatLong } from './dates'
import { safeFileName } from './share'
import { zipBuilder } from './zip'

export interface ArchiveSource {
  dog: { name: string; unnamed?: boolean; photoFileId?: string }
  entries: { date: string; text: string; photos: { fileId: string }[] }[]
  documents: { title: string; date: string; fileIds: string[] }[]
}

const EXTENSIONS: Record<string, string> = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/webp': 'webp' }
const extension = (type: string) => EXTENSIONS[type] ?? 'jpg'

/** Les souvenirs, du plus ancien au plus récent, comme un carnet. */
export function souvenirsText(name: string, entries: ArchiveSource['entries']): string {
  const written = entries.filter((e) => e.text.trim() || e.photos.length).sort((a, b) => a.date.localeCompare(b.date))
  const lines = written.map((e) => {
    const photos = e.photos.length ? `(${e.photos.length} photo${e.photos.length > 1 ? 's' : ''})` : ''
    return [formatLong(e.date), e.text.trim(), photos].filter(Boolean).join('\n')
  })
  return `${[`Le journal de ${name}`, ...lines].join('\n\n')}\n`
}

/** Prépare le .zip. Un fichier qui ne s’ouvre pas (hors ligne) ne bloque pas les autres : `missing` les compte. */
export async function buildArchive(
  source: ArchiveSource,
  files: { all: unknown; measure: unknown; load: (fileId: string) => Promise<Blob>; onProgress?: (done: number, total: number) => void },
  now: Date,
): Promise<{ blob: Blob; missing: number }> {
  const zip = zipBuilder(now)
  await zip.add('souvenirs.txt', souvenirsText(source.dog.unnamed ? 'votre chien' : source.dog.name, source.entries))
  await zip.add('donnees.json', JSON.stringify(files.all, null, 1))
  await zip.add('mesure.json', JSON.stringify(files.measure, null, 1))

  const wanted = [
    ...(source.dog.photoFileId ? [{ id: source.dog.photoFileId, path: 'photos/profil' }] : []),
    ...source.entries.flatMap((e) => e.photos.map((p) => ({ id: p.fileId, path: `photos/${e.date}` }))),
    ...source.documents.flatMap((d) => d.fileIds.map((id, page) => ({ id, path: `documents/${d.date} ${safeFileName(d.title).replace(/\s+/g, ' ')}${d.fileIds.length > 1 ? ` page ${page + 1}` : ''}` }))),
  ]
  let missing = 0
  for (const [n, { id, path }] of wanted.entries()) {
    files.onProgress?.(n + 1, wanted.length)
    try {
      const blob = await files.load(id)
      await zip.add(`${path}.${extension(blob.type)}`, blob)
    } catch {
      missing++
    }
  }
  return { blob: zip.finish(), missing }
}
