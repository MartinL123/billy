import { expect, test, type Page } from '@playwright/test'
import { goHash, tabBar } from './app'
import { AUTH_URL, FIRESTORE_URL, addTester, newUser } from './emulator'

// T-126 : un inconnu arrive seul, crée son compte, puis l'efface sans rien laisser.

const PASSWORD = 'un-mot-de-passe'
const newEmail = () => `e2e-inscription-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@billy.test`

async function signUp(page: Page, email: string) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel(/^Mot de passe \(/).fill(PASSWORD)
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
}

/** L'uid d'un compte de l'émulateur, ou rien s'il n'existe pas (ou plus). */
async function uidOf(email: string): Promise<string | undefined> {
  const response = await fetch(`${AUTH_URL}/identitytoolkit.googleapis.com/v1/projects/demo-billy/accounts:query`, {
    method: 'POST',
    headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
    body: '{}',
  })
  const body = (await response.json()) as { userInfo?: { email?: string; localId: string }[] }
  return body.userInfo?.find((u) => u.email === email)?.localId
}

const docUrl = (path: string) => `${FIRESTORE_URL}/v1/projects/demo-billy/databases/(default)/documents/${path}`
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }
async function put(path: string, fields: Record<string, unknown>) {
  const response = await fetch(docUrl(path), { method: 'PATCH', headers: owner, body: JSON.stringify({ fields }) })
  if (!response.ok) throw new Error(`Écriture impossible (${path}) : ${response.status}`)
}
const exists = async (path: string) => (await fetch(docUrl(path), { headers: owner })).ok
/** Les sous-collections qui restent sous un compte, au serveur. */
async function leftovers(uid: string): Promise<string[]> {
  const response = await fetch(`${docUrl(`users/${uid}`)}:listCollectionIds`, { method: 'POST', headers: owner, body: '{}' })
  return ((await response.json()) as { collectionIds?: string[] }).collectionIds ?? []
}

/** Crée le compte, puis l'autorise (T-127), jusqu'aux questions du départ. */
async function signUpAsTester(page: Page, email: string): Promise<string> {
  await signUp(page, email)
  await expect(page.getByRole('heading', { name: 'Flair est en test privé' })).toBeVisible({ timeout: 30_000 })
  const uid = (await uidOf(email))!
  await addTester(uid)
  await page.getByRole('button', { name: 'Réessayer' }).click()
  await expect(page).toHaveURL(/#\/questionnaire/, { timeout: 30_000 })
  return uid
}

test('T-127 · un compte que Martin n’a pas choisi ne voit que « test privé » et n’écrit rien au serveur', async ({ page }) => {
  const email = newEmail()
  await signUp(page, email)
  await expect(page.getByRole('heading', { name: 'Flair est en test privé' })).toBeVisible({ timeout: 30_000 })
  await goHash(page, '#/profil')
  await expect(page.getByRole('heading', { name: 'Flair est en test privé' })).toBeVisible()
  expect(await leftovers((await uidOf(email))!)).toEqual([])
  await page.getByRole('button', { name: 'Se déconnecter' }).click()
  await expect(page.getByRole('button', { name: 'Créer mon compte' })).toBeVisible()
})

test('T-126 · un inconnu comprend l’app, crée son compte et arrive aux questions', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByText('Toute la vie de votre chien au même endroit.')).toBeVisible()
  // L'action principale est visible sans défiler.
  await expect(page.getByRole('button', { name: 'Créer mon compte' })).toBeInViewport()
  await signUpAsTester(page, newEmail())
  await page.getByRole('button', { name: 'Continuer plus tard' }).click()
  await expect(tabBar(page)).toBeVisible()
  await expect(page.getByText('Votre mot de passe vous a été donné')).toHaveCount(0)
})

test('T-126 · les erreurs disent quoi faire, et la page sur les données ne vide pas le formulaire', async ({ page }) => {
  const known = await newUser()
  await page.goto('./')
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  const submit = page.getByRole('button', { name: 'Créer mon compte' })
  await page.getByLabel('E-mail').fill(known.email)
  await page.getByLabel(/^Mot de passe \(/).fill('court')
  await submit.click()
  await expect(page.getByRole('alert')).toHaveText('Choisissez un mot de passe de 8 caractères au moins.')
  await page.getByLabel(/^Mot de passe \(/).fill(PASSWORD)
  await page.getByRole('button', { name: 'Vos données et vous' }).click()
  await expect(page.getByRole('heading', { name: 'Tout effacer' })).toBeVisible()
  await page.getByRole('button', { name: 'Retour' }).click()
  await submit.click()
  await expect(page.getByRole('alert')).toHaveText('Un compte existe déjà avec cette adresse. Connectez-vous.')
  await page.getByRole('button', { name: 'J’ai déjà un compte' }).click()
  await expect(page.getByLabel('E-mail')).toHaveValue(known.email)
})

for (const inPack of [false, true]) {
  test(`T-126 · supprimer son compte efface tout${inPack ? ' (ancien membre de la meute)' : ''}`, async ({ page }) => {
    const email = newEmail()
    const uid = await signUpAsTester(page, email)
    const token = `jeton-e2e-${uid}`.padEnd(24, 'x')
    const text = (stringValue: string) => ({ stringValue })
    await put(`users/${uid}/journal/2026-12-27`, { date: text('2026-12-27') })
    await put(`users/${uid}/entries/e1`, { date: text('2026-12-27'), text: text('Balade') })
    await put(`users/${uid}/private/live`, { liveShares: { arrayValue: { values: [{ mapValue: { fields: { token: text(token), startedAt: text('2026-12-27T10:00:00Z') } } }] } } })
    await put(`live/${token}`, { ownerUid: text(uid), dogName: text('Rex') })
    await put(`viewers/proche-${uid}`, { owner: text(uid) })
    await put(`invites/code-${uid}`, { owner: text(uid) })
    if (inPack) {
      await put(`community/meute/members/${uid}`, { dogName: text('Rex') })
      await put(`community/meute/marks/${uid}`, { uid: text(uid) })
      await put(`community/meute/challenges/2026-10-12/rows/${uid}`, { dogName: text('Rex') })
    }

    await goHash(page, '#/profil')
    await page.getByRole('button', { name: 'Supprimer mon compte et mes données' }).click()
    await page.getByLabel(/Votre mot de passe, pour confirmer/).fill(PASSWORD)
    await page.getByRole('button', { name: 'Tout supprimer définitivement' }).click()
    // De retour devant la porte, comme un inconnu.
    await expect(page.getByRole('button', { name: 'Créer mon compte' })).toBeVisible({ timeout: 30_000 })

    expect(await uidOf(email)).toBeUndefined()
    expect(await leftovers(uid)).toEqual([])
    for (const path of [`live/${token}`, `viewers/proche-${uid}`, `invites/code-${uid}`, `community/meute/members/${uid}`, `community/meute/marks/${uid}`, `community/meute/challenges/2026-10-12/rows/${uid}`]) {
      expect(await exists(path), path).toBe(false)
    }
  })
}
