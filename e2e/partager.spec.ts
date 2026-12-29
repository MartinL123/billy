import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, patchProfile, seedDoc, seedProfile } from './emulator'

// T-143 : un souvenir devient une carte à partager. On lit l'image vraiment remise à la feuille de partage.

const text = (stringValue: string) => ({ stringValue })
const empty = { arrayValue: {} }
const photo = { mapValue: { fields: { fileId: text('photo-e2e'), thumbFileId: text('photo-e2e') } } }

async function seed(uid: string, jpeg?: string) {
  await seedProfile(uid)
  await patchProfile(uid, { name: text('Rex'), birthDate: text('2026-05-13') })
  if (jpeg) await seedDoc(uid, 'files/photo-e2e', { mimeType: text('image/jpeg'), size: { integerValue: '1000' }, kind: text('photo'), data: { bytesValue: jpeg } })
  await seedDoc(uid, 'entries/avec-photo', { date: text('2026-12-25'), text: text('Premier bain dans la rivière. Il a hésité.'), tags: empty, photos: { arrayValue: { values: [photo] } } })
  await seedDoc(uid, 'entries/sans-photo', { date: text('2026-12-18'), text: text('Il a dormi toute la nuit dans son panier.'), tags: empty, photos: empty })
  await seedDoc(uid, 'entries/balade', { date: text('2026-12-17'), text: text('Bords de Seine'), tags: empty, photos: empty, route: { mapValue: { fields: { points: empty, distanceM: { integerValue: '900' }, durationMin: { integerValue: '20' }, moments: empty } } } })
}

/** Une photo de 800 × 600, dessinée par le navigateur du test. */
const drawJpeg = () => {
  const c = document.createElement('canvas')
  c.width = 800
  c.height = 600
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#cfe4f2'
  ctx.fillRect(0, 0, 800, 600)
  ctx.fillStyle = '#c48a52'
  ctx.fillRect(250, 200, 300, 200)
  return c.toDataURL('image/jpeg').split(',')[1]!
}

test('T-143 · partager un souvenir avec sa photo, puis cacher la phrase', async ({ context }) => {
  await skipOpening(context)
  await context.addInitScript(() => {
    const w = window as unknown as { shared: string[] }
    w.shared = []
    navigator.canShare = () => true
    navigator.share = async (data) => void w.shared.push(`${data!.files![0]!.name} ${data!.files![0]!.type} ${data!.files![0]!.size > 10_000}`)
  })
  const page = await context.newPage()
  const user = await newUser()
  await seed(user.uid, await page.evaluate(drawJpeg))
  await login(page, user)
  await goHash(page, '#/souvenir/avec-photo')
  await page.getByRole('link', { name: 'Partager' }).click()
  const card = page.getByRole('img', { name: /^Carte souvenir/ })
  await expect(card).toHaveAccessibleName(/Rex, 7 mois, Premier bain dans la rivière\., 25 décembre 2026/)
  await expect(page.getByRole('button', { name: 'Partager' })).toBeInViewport()
  const first = await card.getAttribute('src')
  await page.getByRole('button', { name: 'Partager' }).click()
  expect(await page.evaluate(() => (window as unknown as { shared: string[] }).shared)).toEqual(['souvenir-25-decembre-2026.jpg image/jpeg true'])
  await page.getByRole('switch', { name: 'Montrer ma phrase' }).click()
  await expect(card).not.toHaveAccessibleName(/Premier bain/)
  // L’image se redessine un instant après le changement de texte.
  await expect.poll(() => card.getAttribute('src')).not.toBe(first)
  await page.getByRole('button', { name: 'Souvenir' }).click()
  await expect(page.getByRole('heading', { name: /25 décembre 2026/ })).toBeVisible()
})

test('T-143 · sans feuille de partage, l’image s’enregistre ; sans photo, la phrase la remplace', async ({ context }) => {
  await skipOpening(context)
  await context.addInitScript(() => {
    navigator.canShare = () => false
  })
  const user = await newUser()
  await seed(user.uid)
  const page = await context.newPage()
  await login(page, user)
  await goHash(page, '#/souvenir/sans-photo/partager')
  await expect(page.getByRole('switch')).toHaveCount(0)
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Enregistrer l’image' }).click()
  expect((await download).suggestedFilename()).toBe('souvenir-18-decembre-2026.jpg')
  // La photo n'est jamais arrivée au serveur : on le dit, sans carte incomplète.
  await goHash(page, '#/souvenir/avec-photo/partager')
  await expect(page.getByRole('button', { name: 'Réessayer' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Enregistrer l’image' })).toHaveCount(0)
  // Une balade ne se partage pas.
  await goHash(page, '#/souvenir/balade')
  await expect(page.getByRole('link', { name: 'Modifier' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Partager' })).toHaveCount(0)
})
