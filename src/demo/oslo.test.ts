import { describe, expect, it } from 'vitest'
import { addDays } from '../lib/dates'
import { osloDocs } from './oslo'
import { withPictures } from './pictures'

const today = '2027-03-10'
const docs = withPictures(osloDocs(today))
const byPath = new Map(docs)

describe('Oslo, le chien de la démo', () => {
  it('a une vie qui s’arrête hier et des soins à venir', () => {
    const lived = docs.filter(([path]) => /^(entries|walks|sessions|dailyQuest|weights|xpLog)\//.test(path))
    expect(lived.length).toBeGreaterThan(80)
    for (const [path, data] of lived) expect(String(data.date) < today, path).toBe(true)
    expect(docs.some(([path, data]) => path.startsWith('events/') && data.done === false && data.date === addDays(today, 4))).toBe(true)
  })

  it('n’écrit jamais deux fois le même document', () => expect(byPath.size).toBe(docs.length))

  it('a un dessin existant derrière chaque image, et aucun nom de lieu', () => {
    const photos = docs.flatMap(([, data]) => (Array.isArray(data.photos) ? (data.photos as { fileId: string }[]) : []))
    expect(photos).toHaveLength(5)
    for (const id of [byPath.get('dog/billy')?.photoFileId, ...photos.map((p) => p.fileId)]) expect(byPath.has(`files/${id}`)).toBe(true)
    expect(docs.some(([, data]) => data.commune)).toBe(false)
  })

  it('n’a que des numéros de téléphone réservés à la fiction', () => {
    const { vet, trainer } = byPath.get('dog/billy') as Record<string, { phone: string }>
    // Arcep : 01 99 00 xx xx n’est attribué à personne.
    for (const contact of [vet, trainer]) expect(contact?.phone).toMatch(/^01 99 00 /)
  })
})
