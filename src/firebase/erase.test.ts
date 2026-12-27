import { readdirSync, readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'

vi.mock('./app', () => ({ auth: {}, db: {} }))

/** Tout le code de l’app, tests exclus. */
const sources = () =>
  readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((f) => /\.tsx?$/.test(f) && !f.includes('.test.'))
    .map((f) => readFileSync(`src/${f}`, 'utf8'))
    .join('\n')

// T-126 : une collection ajoutée plus tard et oubliée ici survivrait à « Supprimer mon compte et mes données ».
it('la suppression du compte couvre toutes les collections que l’app écrit', async () => {
  const { USER_COLLECTIONS } = await import('./erase')
  const used = [...sources().matchAll(/user(?:Col|Doc)\('(\w+)'/g)].map((m) => m[1]!)
  expect(used.length).toBeGreaterThan(20)
  expect([...new Set(used)].filter((name) => !USER_COLLECTIONS.includes(name))).toEqual([])
})
