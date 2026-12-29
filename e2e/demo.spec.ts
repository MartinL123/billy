import path from 'node:path'
import { expect, test } from '@playwright/test'
import { goHash, tabBar } from './app'

const PHOTO = path.resolve('public/icons/icon-192.png')

// T-159 : la démo sans compte. Aucune connexion, aucune requête vers un autre site, et tout s'efface en rechargeant.
test('T-159 · la démo s’ouvre sans compte, on y fait tout, et « Recommencer » remet Oslo comme au début', async ({ page, baseURL }) => {
  const outside: string[] = []
  const errors: string[] = []
  page.on('request', (r) => {
    if (/^https?:|^wss?:/.test(r.url()) && !r.url().startsWith(new URL(baseURL!).origin)) outside.push(r.url())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

  // Un inconnu arrive : l'ouverture, puis la journée d'Oslo, sans rien toucher.
  await page.goto('./')
  await expect(tabBar(page)).toBeVisible()
  const banner = page.getByRole('complementary', { name: 'Démo' })
  await expect(page.getByRole('heading', { name: 'La journée d’Oslo' })).toBeVisible()
  // Vraiment au-dessus du terrain (un essai de clic échoue si le fond passe devant), et la mission reste atteignable.
  await banner.getByRole('button', { name: 'Recommencer' }).click({ trial: true })
  await expect(page.getByRole('link', { name: 'Commencer' })).toBeInViewport()

  // La mission, jusqu'au bout.
  await page.getByRole('link', { name: 'Commencer' }).click()
  const bravo = page.getByRole('heading', { name: 'Comment c’était' })
  for (let i = 0; i < 8 && !(await bravo.isVisible()); i++) await page.getByRole('button', { name: /^(Suivant|C’est fini)$/ }).click()
  await page.getByText('Super', { exact: true }).click()
  await page.getByRole('button', { name: 'Terminer' }).click()
  // Troisième réussite d'Oslo : la première mission d'un visiteur lui montre une étape gagnée.
  await page.getByRole('dialog', { name: 'C’est réussi' }).getByRole('button', { name: 'Continuer' }).click()
  await expect(page.getByRole('heading', { name: 'Sa mission est faite' })).toBeVisible()

  // Un souvenir avec une photo, puis une pesée.
  await goHash(page, '#/noter')
  await page.locator('input[type=file]').setInputFiles(PHOTO)
  await page.getByLabel('Un mot').fill('Essai de la démo')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page).not.toHaveURL(/#\/noter/)
  await goHash(page, '#/journal')
  await expect(page.getByText('Essai de la démo').first()).toBeVisible()
  await goHash(page, '#/sante/poids?ajouter=1')
  const sheet = page.getByRole('dialog', { name: 'Ajouter une pesée' })
  await sheet.getByLabel('Poids').fill('18,4')
  await sheet.getByRole('button', { name: /^(Enregistrer|Ajouter)/ }).click()
  await expect(page.getByText('18,4').first()).toBeVisible()

  // Le profil ne propose rien qui demande un compte.
  await goHash(page, '#/profil')
  await expect(page.getByRole('heading', { name: 'Cette démo' })).toBeVisible()
  for (const name of ['Se déconnecter', 'Supprimer mon compte', 'Changer mon mot de passe']) await expect(page.getByText(name)).toHaveCount(0)

  // Recommencer : comme au premier jour.
  await page.getByRole('button', { name: 'Recommencer la démo' }).click()
  await expect(page.getByRole('link', { name: 'Commencer' })).toBeVisible()
  await goHash(page, '#/journal')
  await expect(page.getByText('Oslo est inventé')).toBeVisible()
  await expect(page.getByText('Essai de la démo')).toHaveCount(0)

  expect(outside).toEqual([])
  expect(errors).toEqual([])
})
