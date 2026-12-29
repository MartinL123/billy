import { expect, test, type Page } from '@playwright/test'
import { goHash, tabBar } from './app'
import { AUTH_URL, FIRESTORE_URL, newUser } from './emulator'

// T-126 : un inconnu arrive seul, crée son compte, puis l'efface sans rien laisser.

const PASSWORD = 'un-mot-de-passe'
const newEmail = () => `e2e-inscription-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@billy.test`

async function signUp(page: Page, email: string) {
  await page.goto('./')
  await page.getByRole('button', { name: 'Commencer' }).click()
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

test('T-126 · un inconnu comprend l’app, crée son compte et arrive aux questions', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Toute la vie de votre chien au même endroit' })).toBeVisible()
  // L'action principale est visible sans défiler.
  await expect(page.getByRole('button', { name: 'Commencer' })).toBeInViewport()
  await signUp(page, newEmail())
  await expect(page).toHaveURL(/#\/questionnaire/, { timeout: 30_000 })
  await expect(page.getByRole('heading', { name: /Comment s’appelle votre chien/ })).toBeVisible()
  // On peut regarder l’app avant de répondre : les questions restent proposées.
  await page.getByRole('button', { name: 'Retour' }).click()
  await expect(tabBar(page)).toBeVisible()
  await expect(page.getByRole('link', { name: /Présenter votre chien/ })).toBeVisible()
})

test('T-148 · « Comment avez-vous connu l’app ? » : facultatif, gardé dans le compte', async ({ page }) => {
  const email = newEmail()
  await page.goto('./')
  await page.getByRole('button', { name: 'Commencer' }).click()
  await page.getByLabel(/^Comment avez-vous connu/).selectOption('ami')
  await expect(page.getByRole('button', { name: 'Créer mon compte' })).toBeInViewport()
  await page.getByLabel('E-mail').fill(email)
  await page.getByLabel(/^Mot de passe \(/).fill(PASSWORD)
  await page.getByRole('button', { name: 'Créer mon compte' }).click()
  await expect(page).toHaveURL(/#\/questionnaire/, { timeout: 30_000 })
  const uid = (await uidOf(email))!
  await expect.poll(async () => {
    const response = await fetch(docUrl(`users/${uid}`), { headers: owner })
    return ((await response.json()) as { fields?: { source?: { stringValue: string } } }).fields?.source?.stringValue
  }).toBe('ami')
})

test('T-148 · l’adresse se confirme par e-mail, sans bloquer l’app', async ({ page }) => {
  const codes = async (email: string) => {
    const response = await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-billy/oobCodes')
    const { oobCodes = [] } = (await response.json()) as { oobCodes?: { email: string; requestType: string; oobLink: string }[] }
    return oobCodes.filter((c) => c.email === email.toLowerCase() && c.requestType === 'VERIFY_EMAIL')
  }
  const email = newEmail()
  await page.goto('./')
  await signUp(page, email)
  await expect(page).toHaveURL(/#\/questionnaire/, { timeout: 30_000 })
  await expect.poll(async () => (await codes(email)).length).toBe(1)
  await page.evaluate(() => (location.hash = '#/profil'))
  const box = page.getByRole('region', { name: 'Confirmer votre e-mail' })
  await box.getByRole('button', { name: 'Renvoyer l’e-mail' }).click()
  await expect(box.getByText('E-mail envoyé')).toBeVisible()
  await expect.poll(async () => (await codes(email)).length).toBe(2)
  // Le lien touché, le message disparaît au retour sur le profil.
  await fetch((await codes(email)).at(-1)!.oobLink)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Changer mon mot de passe' })).toBeVisible()
  await expect(box).toHaveCount(0)
})

test('T-126 · les erreurs disent quoi faire, et la page sur les données ne vide pas le formulaire', async ({ page }) => {
  const known = await newUser()
  await page.goto('./')
  await page.getByRole('button', { name: 'Commencer' }).click()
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
    await signUp(page, email)
    await expect(page).toHaveURL(/#\/questionnaire/, { timeout: 30_000 })
    const uid = (await uidOf(email))!
    const token = `jeton-e2e-${uid}`.padEnd(24, 'x')
    const text = (stringValue: string) => ({ stringValue })
    await put(`users/${uid}/journal/2026-12-27`, { date: text('2026-12-27') })
    await put(`users/${uid}/entries/e1`, { date: text('2026-12-27'), text: text('Balade') })
    await put(`users/${uid}/private/live`, { liveShares: { arrayValue: { values: [{ mapValue: { fields: { token: text(token), startedAt: text('2026-12-27T10:00:00Z') } } }] } } })
    await put(`live/${token}`, { ownerUid: text(uid), dogName: text('Rex') })
    await put(`viewers/proche-${uid}`, { owner: text(uid) })
    await put(`invites/code-${uid}`, { owner: text(uid) })
    // T-139 : il partage ses semaines du test privé.
    await page.getByRole('button', { name: 'Retour' }).click()
    await page.getByRole('button', { name: 'D’accord' }).click()
    await expect.poll(() => exists(`testWeeks/${uid}`)).toBe(true)
    if (inPack) {
      await put(`community/meute/members/${uid}`, { dogName: text('Rex') })
      await put(`community/meute/marks/${uid}`, { uid: text(uid) })
      await put(`community/meute/challenges/2026-10-12/rows/${uid}`, { dogName: text('Rex') })
    }

    await goHash(page, '#/profil')
    await page.getByRole('button', { name: 'Supprimer mon compte' }).click()
    await page.getByLabel(/Votre mot de passe, pour confirmer/).fill(PASSWORD)
    await page.getByRole('button', { name: 'Tout supprimer définitivement' }).click()
    // De retour devant la porte, comme un inconnu.
    await expect(page.getByRole('button', { name: 'Commencer' })).toBeVisible({ timeout: 30_000 })

    expect(await uidOf(email)).toBeUndefined()
    expect(await leftovers(uid)).toEqual([])
    for (const path of [`testWeeks/${uid}`, `live/${token}`, `viewers/proche-${uid}`, `invites/code-${uid}`, `community/meute/members/${uid}`, `community/meute/marks/${uid}`, `community/meute/challenges/2026-10-12/rows/${uid}`]) {
      expect(await exists(path), path).toBe(false)
    }
  })
}

test('T-142 · « Commencer » reste à l’écran quand le texte est agrandi', async ({ page }) => {
  await page.goto('./')
  const start = page.getByRole('button', { name: 'Commencer' })
  await expect(start).toBeVisible({ timeout: 30_000 })
  for (const size of ['22px', '34px']) {
    await page.evaluate((s) => {
      document.documentElement.style.fontSize = s
      window.dispatchEvent(new Event('resize'))
    }, size)
    await expect(start).toBeInViewport({ ratio: 1 })
  }
})
