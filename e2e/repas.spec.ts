import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, patchProfile, seedProfile, serverProfile } from './emulator'

const text = (value: string) => ({ stringValue: value })
const meal = (label: string, time: string) => ({ mapValue: { fields: { label: text(label), time: text(time) } } })

test('Modifier ses repas : de trois à deux, les grammes, une heure ; le reste du profil ne bouge pas', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await patchProfile(user.uid, {
    allergies: text('Poulet'),
    feeding: { mapValue: { fields: { gramsPerDay: { integerValue: '330' }, meals: { arrayValue: { values: [meal('Matin', '07:30'), meal('Midi', '12:30'), meal('Soir', '19:30')] } } } } },
  })
  const page = await context.newPage()
  await login(page, user)
  const { feeding: _, ...rest } = await serverProfile(user.uid)

  await goHash(page, '#/sante/repas')
  await page.getByRole('button', { name: 'Modifier ses repas' }).click()
  const sheet = page.getByRole('dialog')
  await sheet.getByRole('button', { name: '2', exact: true }).click()
  await sheet.getByLabel('Grammes par jour').fill('400')
  await sheet.getByLabel('Heure du repas 2').fill('20:00')
  await expect(sheet.getByText('Soit 200 g par repas')).toBeVisible()
  await sheet.getByRole('button', { name: 'Enregistrer' }).click()

  await expect(page.getByText(/400\sg par jour · 200\sg par repas/)).toBeVisible()
  await expect(page.getByText(/Supprimez les anciens dans l’app Calendrier/)).toBeVisible()
  await expect.poll(async () => (await serverProfile(user.uid)).feeding).toEqual({ mapValue: { fields: { gramsPerDay: { integerValue: '400' }, meals: { arrayValue: { values: [meal('Matin', '07:30'), meal('Soir', '20:00')] } } } } })
  const { feeding: __, ...after } = await serverProfile(user.uid)
  expect(after).toEqual(rest)
})
