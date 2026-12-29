import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, seedProfile, serverDocs } from './emulator'

// T-147 : trouver un jeu en deux touchers, le lire, le noter, et revenir à la même liste.

test('T-147 · d’Apprendre à un jeu noté dans le journal', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  const page = await context.newPage()
  await login(page, user)
  await goHash(page, '#/apprendre')
  await page.getByRole('link', { name: /Des idées de jeux/ }).click()
  await expect(page.getByRole('heading', { name: /^Jouer avec/ })).toBeVisible()

  await page.getByRole('button', { name: 'En balade' }).click()
  await expect(page.getByRole('link', { name: /La balade du nez/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Les gobelets/ })).toHaveCount(0)
  await page.getByRole('link', { name: /La balade du nez/ }).click()
  await expect(page.getByRole('heading', { name: 'Comment jouer' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  // Le retour garde le moment choisi.
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(page.getByRole('button', { name: 'En balade' })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('link', { name: /La balade du nez/ }).click()
  await page.getByRole('button', { name: 'On y a joué, je le note' }).click()
  await expect(page.getByLabel('Un mot ?')).toHaveValue('Jeu\u00a0: La balade du nez')
  await page.getByRole('button', { name: /Enregistrer/ }).click()
  await expect.poll(async () => JSON.stringify(await serverDocs(user.uid, 'entries'))).toContain('La balade du nez')
})

test('T-147 · un jeu inconnu ramène à la liste', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  const page = await context.newPage()
  await login(page, user)
  await goHash(page, '#/jeux/nexiste-pas')
  await expect(page.getByRole('heading', { name: /^Jouer avec/ })).toBeVisible()
})
