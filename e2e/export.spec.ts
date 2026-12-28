import { execFileSync } from 'node:child_process'
import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, seedDoc, seedProfile } from './emulator'

// T-140 : « Exporter mes données » donne les textes et les photos, pas seulement des compteurs.

const text = (value: string) => ({ stringValue: value })
const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=='

const seed = async (uid: string) => {
  await seedProfile(uid)
  await seedDoc(uid, 'files/photo1', { mimeType: text('image/png'), size: { integerValue: '70' }, kind: text('photo'), data: { bytesValue: pixel } })
  const photo = { mapValue: { fields: { fileId: text('photo1'), thumbFileId: text('photo1') } } }
  await seedDoc(uid, 'entries/e1', { date: text('2026-12-12'), text: text('Première neige'), tags: { arrayValue: {} }, photos: { arrayValue: { values: [photo] } } })
}

test('L’export contient les textes et les photos', async ({ context }) => {
  await skipOpening(context)
  // Un navigateur sans partage de fichiers : le téléchargement part seul.
  await context.addInitScript(() => Object.defineProperty(navigator, 'canShare', { value: () => false }))
  const user = await newUser()
  await seed(user.uid)
  const page = await context.newPage()
  await login(page, user)
  await goHash(page, '#/confidentialite')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter mes données' }).click()
  const file = await download
  expect(file.suggestedFilename()).toMatch(/^flair-export-.*\.zip$/)
  const script = 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);assert z.testzip() is None;print(sorted(z.namelist()));print(z.read("souvenirs.txt").decode());print(z.read("donnees.json").decode())'
  const out = execFileSync('python3', ['-I', '-c', script, await file.path()], { env: { ...process.env, PYTHONIOENCODING: 'utf-8' } }).toString()
  expect(out).toContain("['donnees.json', 'mesure.json', 'photos/2026-12-12.png', 'souvenirs.txt']")
  expect(out).toContain('12 décembre 2026\nPremière neige\n(1 photo)')
  expect(out).toContain('"text": "Première neige"')
})

test('Sur iPhone, l’export se prépare puis s’enregistre d’un second toucher', async ({ context }) => {
  await skipOpening(context)
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'canShare', { value: () => true })
    Object.defineProperty(navigator, 'share', { value: async (d: ShareData) => void ((window as unknown as { shared: string }).shared = d.files![0]!.name) })
  })
  const user = await newUser()
  await seed(user.uid)
  const page = await context.newPage()
  await login(page, user)
  await goHash(page, '#/confidentialite')
  await page.getByRole('button', { name: 'Exporter mes données' }).click()
  await page.getByRole('button', { name: 'Enregistrer le fichier' }).click()
  await expect(page.getByRole('button', { name: 'Exporter mes données' })).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { shared: string }).shared)).toMatch(/\.zip$/)
})
