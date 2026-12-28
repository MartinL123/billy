import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { buildArchive, souvenirsText } from './exportArchive'
import { crc32 } from './zip'

const source = {
  dog: { name: 'Rex', photoFileId: 'profil' },
  entries: [
    { date: '2026-12-12', text: 'Première neige', photos: [{ fileId: 'a' }, { fileId: 'b' }] },
    { date: '2026-10-01', text: 'Arrivée', photos: [{ fileId: 'perdue' }] },
  ],
  documents: [
    { title: 'Ordonnance : été', date: '2026-11-02', fileIds: ['pdf'] },
    { title: 'Carnet', date: '2026-11-03', fileIds: ['c', 'd'] },
  ],
}
const load = async (id: string) => {
  if (id === 'perdue') throw new Error('hors ligne')
  return new Blob([`contenu ${id}`], { type: id === 'pdf' ? 'application/pdf' : 'image/jpeg' })
}

describe('export complet (T-140)', () => {
  it('calcule le CRC de référence', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926)
  })

  it('range les textes, les photos et les documents dans un .zip que d’autres logiciels ouvrent', async () => {
    const steps: string[] = []
    const { blob, missing } = await buildArchive(source, { all: { entries: ['tout'] }, measure: { version: 1 }, load, onProgress: (n, total) => steps.push(`${n}/${total}`) }, new Date('2026-12-28T12:00:00Z'))
    expect(missing).toBe(1)
    expect(steps.at(-1)).toBe('7/7')

    const folder = mkdtempSync(join(tmpdir(), 'flair-zip-'))
    writeFileSync(join(folder, 'export.zip'), new Uint8Array(await blob.arrayBuffer()))
    // Relu par un autre logiciel que le nôtre (zipfile vérifie aussi chaque CRC).
    const script = 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;z.extractall(sys.argv[2]);sys.stdout.buffer.write("\\n".join(z.namelist()).encode())'
    const names = execFileSync('python3', ['-I', '-c', script, join(folder, 'export.zip'), folder]).toString().split('\n')
    expect(names).toEqual([
      'souvenirs.txt', 'donnees.json', 'mesure.json', 'photos/profil.jpg', 'photos/2026-12-12.jpg', 'photos/2026-12-12 (2).jpg',
      'documents/2026-11-02 Ordonnance été.pdf', 'documents/2026-11-03 Carnet page 1.jpg', 'documents/2026-11-03 Carnet page 2.jpg',
    ])
    expect(readFileSync(join(folder, 'photos/2026-12-12 (2).jpg'), 'utf8')).toBe('contenu b')
  })

  it('écrit le journal du plus ancien au plus récent', () => {
    expect(souvenirsText('Rex', source.entries)).toBe('Le journal de Rex\n\n1er octobre 2026\nArrivée\n(1 photo)\n\n12 décembre 2026\nPremière neige\n(2 photos)\n')
  })
})
