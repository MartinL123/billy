import { expect, test, type BrowserContext } from '@playwright/test'
import { goHash, login, skipOpening, tabBar } from './app'
import { newUser, seedDoc, seedProfile, serverDoc, serverDocs, type TestUser } from './emulator'

// T-142 : ce qui casse en vrai. Un réseau qui ne répond pas, une journée hors ligne, une saisie qu’on ne doit pas perdre.

const text = (stringValue: string) => ({ stringValue })
const empty = { arrayValue: {} }
const dayAt = (shift: number) => new Date(Date.now() + shift * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
const PHOTO = 'public/icons/icon-512.png'

async function open(context: BrowserContext, seed?: (user: TestUser) => Promise<void>) {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  const dog = (await serverDoc(user.uid, 'dog/billy'))!
  await seedDoc(user.uid, 'dog/billy', { ...dog, name: text('Rex'), questionnaire: { mapValue: { fields: { answers: { mapValue: {} }, essentialsAt: text('2026-10-20T10:00:00Z') } } } })
  await seed?.(user)
  const page = await context.newPage()
  await login(page, user)
  return { page, user }
}

test('T-142 · le réseau ne répond pas : l’app s’ouvre quand même, avec ce qui est sur l’appareil', async ({ context }) => {
  const { page } = await open(context, (user) => seedDoc(user.uid, 'entries/bain', { date: text(dayAt(0)), text: text('Premier bain'), tags: empty, photos: empty }))
  await tabBar(page).getByRole('link', { name: 'Journal' }).click()
  await expect(page.getByText('Premier bain').first()).toBeVisible()
  // Les appels partent et ne reviennent jamais (métro, wifi d’hôtel) : bien pire que « hors ligne ».
  await context.route(/:(8080|9099)\//, () => undefined)
  await page.reload({ waitUntil: 'commit' })
  await expect(tabBar(page)).toBeVisible({ timeout: 10_000 })
  await expect(page.getByText('Premier bain').first()).toBeVisible()
})

test('T-142 · une journée hors ligne : souvenir avec photo, pesée, soin et sortie partent au retour du réseau', async ({ context }) => {
  const { page, user } = await open(context)
  await context.setOffline(true)
  await expect(page.getByText('Pas de réseau.')).toBeVisible()

  await goHash(page, '#/noter')
  await page.locator('input[type=file]').setInputFiles(PHOTO)
  await expect(page.getByRole('img', { name: 'Photo 1' })).toBeVisible()
  await page.getByLabel('Un mot ?').fill('Il a nagé')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(tabBar(page)).toBeVisible()

  await goHash(page, '#/sante/poids?ajouter=1')
  await page.getByLabel('Poids').fill('11,85')
  await page.getByRole('dialog').getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)

  await goHash(page, '#/evenement/nouveau?type=vaccin')
  await page.getByRole('button', { name: 'Enregistrer' }).click()

  await goHash(page, '#/journal')
  await expect(page.getByText('Il a nagé').first()).toBeVisible()
  await page.getByRole('button', { name: 'Une sortie' }).click()
  await page.getByRole('button', { name: 'C’est noté' }).click()
  expect(await serverDocs(user.uid, 'entries')).toHaveLength(0)

  await context.setOffline(false)
  await expect.poll(async () => (await serverDocs(user.uid, 'entries')).length, { timeout: 40_000 }).toBe(1)
  await expect.poll(async () => (await serverDocs(user.uid, 'files')).length).toBe(2)
  await expect.poll(async () => (await serverDocs(user.uid, 'weights')).map((d) => d.fields?.kg)).toEqual([{ doubleValue: 11.85 }])
  await expect.poll(async () => (await serverDocs(user.uid, 'events')).filter((d) => JSON.stringify(d.fields?.type).includes('vaccin')).length).toBe(1)
  await expect.poll(async () => (await serverDocs(user.uid, 'walks')).length).toBe(1)
})

test('T-142 · une photo ajoutée depuis la sortie d’hier est datée d’hier, et on revient sur cette sortie', async ({ context }) => {
  const yesterday = dayAt(-1)
  const { page, user } = await open(context, (u) =>
    seedDoc(u.uid, `walks/${yesterday}`, { date: text(yesterday), done: { mapValue: { fields: { soir: text('18:30') } } }, noted: { mapValue: { fields: { soir: { integerValue: '25' } } } } }),
  )
  await tabBar(page).getByRole('link', { name: 'Journal' }).click()
  await page.getByRole('link', { name: /Sortie du soir/ }).click()
  await expect(page).toHaveURL(/#\/sortie\//)
  await page.getByRole('link', { name: 'Ajouter une photo ou un mot' }).click()
  await page.getByLabel('Un mot ?').fill('Il a croisé un hérisson')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page).toHaveURL(/#\/sortie\//)
  await expect.poll(async () => (await serverDocs(user.uid, 'entries')).map((d) => d.fields?.date)).toEqual([text(yesterday)])
})

test('T-142 · « Marquer comme fait » garde ce qui vient d’être écrit dans la note', async ({ context }) => {
  const { page, user } = await open(context, (u) =>
    seedDoc(u.uid, 'events/puces', { title: text('Antiparasitaire'), type: text('antiparasitaire'), date: text(dayAt(0)), recurrence: text('none'), done: { booleanValue: false } }),
  )
  await goHash(page, '#/evenement/puces')
  await page.getByLabel(/^Note/).fill('Une pipette, 10 à 20 kg')
  await page.getByRole('button', { name: 'Marquer comme fait' }).click()
  await expect.poll(async () => (await serverDoc(user.uid, 'events/puces'))?.done).toEqual({ booleanValue: true })
  expect((await serverDoc(user.uid, 'events/puces'))?.notes).toEqual(text('Une pipette, 10 à 20 kg'))
})

test('T-142 · une date dans le futur est refusée, avec un message', async ({ context }) => {
  const { page } = await open(context)
  await goHash(page, '#/profil/modifier')
  await page.getByLabel('Naissance').fill(dayAt(30))
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('alert')).toHaveText('Aujourd’hui ou avant.')
})
