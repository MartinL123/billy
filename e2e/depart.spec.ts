import { expect, test } from '@playwright/test'
import { login, skipOpening, tabBar } from './app'
import { newUser, serverDoc, serverDocs } from './emulator'

// T-136 : trois questions, puis la première mission, faite jusqu'au bout.

test('T-136 · trois questions, la première mission, et la journée se met à jour', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  const page = await context.newPage()
  await login(page, user)
  await page.getByRole('link', { name: /Présenter votre chien/ }).click()

  // 1. Son nom, seul obligatoire.
  const next = page.getByRole('button', { name: 'Continuer' })
  await next.click()
  await expect(page.getByText('Donnez le nom de votre chien.')).toBeVisible()
  await page.getByLabel('Son nom').fill('Rex')
  await page.getByLabel('Sa date de naissance').fill('2026-06-01')
  await next.click()

  // 2. Par quoi commencer.
  await expect(page.getByRole('heading', { name: /Par quoi commencer avec Rex/ })).toBeVisible()
  await expect(next).toBeDisabled()
  await page.getByRole('radio', { name: /Il ne revient pas/ }).click()
  await next.click()

  // 3. Ses derniers soins.
  await page.getByLabel(/dernier vaccin/).fill('2026-07-31')
  await page.getByRole('button', { name: 'Terminer' }).click()

  await expect(page.getByRole('heading', { name: 'Tout est prêt pour Rex' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Le jeu du prénom' })).toBeVisible()
  await page.getByRole('link', { name: 'Commencer' }).click()

  // La mission, pas à pas.
  const bravo = page.getByRole('heading', { name: 'Bravo à tous les deux' })
  for (let i = 0; i < 8 && !(await bravo.isVisible()); i++) await page.getByRole('button', { name: /^(Suivant|C’est fini)$/ }).click()
  await expect(bravo).toBeVisible()
  await page.getByRole('button', { name: 'Super' }).click()
  await page.getByRole('button', { name: 'Terminer' }).click()

  await expect(page.getByRole('heading', { name: 'Sa mission est faite' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'La journée de Rex' })).toBeVisible()

  // Au serveur : le chien, ses compétences, et une seule séance notée.
  await expect.poll(async () => JSON.stringify((await serverDoc(user.uid, 'dog/billy'))?.activeSkills)).toContain('rappel')
  await expect.poll(async () => (await serverDocs(user.uid, 'entries')).length).toBe(1)

  await tabBar(page).getByRole('link', { name: 'Santé' }).click()
  await expect(page.getByRole('link', { name: /Vaccin/ })).toContainText('31 juillet')

  // Le profil se modifie sans rien perdre de ce que le départ a enregistré.
  await page.goto('./#/profil/modifier')
  await page.getByLabel('Race').fill('Croisé labrador')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText(/croisé labrador/)).toBeVisible()
  await expect.poll(async () => JSON.stringify((await serverDoc(user.uid, 'dog/billy'))?.breed)).toContain('labrador')
  const dog = JSON.stringify(await serverDoc(user.uid, 'dog/billy'))
  expect(dog).toContain('essentialsAt')
  expect(dog).toContain('rappel')
})

test('T-162 · un chien de dix ans ne commence pas comme un chiot', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  const page = await context.newPage()
  await login(page, user)
  await page.getByRole('link', { name: /Présenter votre chien/ }).click()
  const next = page.getByRole('button', { name: 'Continuer' })
  await page.getByLabel('Son nom').fill('Ulysse')
  await page.getByLabel('Sa date de naissance').fill('2016-06-01')
  await next.click()
  await page.getByRole('radio', { name: /conseillez-moi/ }).click()
  await next.click()
  await page.getByRole('button', { name: 'Plus tard' }).click()
  await expect(page.getByRole('heading', { name: 'Tout est prêt pour Ulysse' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Le jeu du bol' })).toBeVisible()
})
