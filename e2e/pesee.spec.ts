import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, patchProfile, seedDoc, seedProfile, serverDocs } from './emulator'

const text = (stringValue: string) => ({ stringValue })
/** Il y a `n` jours, à Paris. */
const ago = (n: number) => new Date(Date.now() - n * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
const empty = { arrayValue: {} }

test('T-013 · la pesée du mois revient sur Aujourd’hui, et part une fois le poids noté', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await patchProfile(user.uid, { name: text('Rex'), birthDate: text(ago(230)) })
  await seedDoc(user.uid, 'entries/souvenir-e2e', { date: text(ago(3)), text: text('Premier bain'), tags: empty, photos: empty })
  await seedDoc(user.uid, 'weights/ancienne', { date: text(ago(40)), kg: { doubleValue: 14.2 } })
  const page = await context.newPage()
  await login(page, user)

  const health = page.getByRole('region', { name: 'Sa santé' })
  await expect(health.getByText('Sa pesée du mois')).toBeVisible()
  await health.getByRole('link', { name: /^Peser/ }).click()
  const sheet = page.getByRole('dialog', { name: 'Ajouter une pesée' })
  await sheet.getByLabel('Poids').fill('16,4')
  await sheet.getByRole('button', { name: /^(Enregistrer|Ajouter)/ }).click()
  await expect(page.getByText('16,4').first()).toBeVisible()
  await expect.poll(async () => (await serverDocs(user.uid, 'weights')).length).toBe(2)

  await goHash(page, '#/')
  await expect(page.getByRole('heading', { name: 'La journée de Rex' })).toBeVisible()
  await expect(page.getByText('Sa pesée du mois')).toHaveCount(0)
})
