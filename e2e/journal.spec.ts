import { expect, test, type BrowserContext } from '@playwright/test'
import { goHash, login, skipOpening, tabBar } from './app'
import { newUser, seedDoc, seedProfile, serverDoc, type TestUser } from './emulator'

// T-136 : les quatre onglets, et rien de perdu sans la carte. Un compte qui a déjà un souvenir et une balade avec son
// tracé les retrouve dans le Journal, et toutes les anciennes adresses de la carte y mènent.

const day = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
const text = (stringValue: string) => ({ stringValue })
const empty = { arrayValue: {} }
const point = (lat: number) => ({ mapValue: { fields: { lat: { doubleValue: lat }, lng: { doubleValue: 2.33 } } } })

async function seedLife(user: TestUser) {
  await seedProfile(user.uid)
  // Un compte d'avant : le départ est déjà fait.
  const dog = (await serverDoc(user.uid, 'dog/billy'))!
  await seedDoc(user.uid, 'dog/billy', { ...dog, name: text('Rex'), questionnaire: { mapValue: { fields: { answers: { mapValue: {} }, essentialsAt: text('2026-10-20T10:00:00Z') } } } })
  await seedDoc(user.uid, 'entries/souvenir-e2e', { date: text(day()), text: text('Premier bain dans la Seine'), tags: empty, photos: empty })
  await seedDoc(user.uid, 'entries/balade-e2e', {
    date: text(day()),
    text: text('Bords de Seine'),
    tags: empty,
    photos: empty,
    route: { mapValue: { fields: { points: { arrayValue: { values: [point(48.9), point(48.905), point(48.91)] } }, distanceM: { integerValue: '1110' }, durationMin: { integerValue: '27' }, moments: empty } } },
  })
}

async function open(context: BrowserContext) {
  await skipOpening(context)
  const user = await newUser()
  await seedLife(user)
  const page = await context.newPage()
  await login(page, user)
  return { page, user }
}

test('T-136 · quatre onglets, la mission en haut d’Aujourd’hui, ni carte ni boutique', async ({ context }) => {
  const { page } = await open(context)
  await expect(tabBar(page).getByRole('link')).toHaveText(['Aujourd’hui', 'Apprendre', 'Journal', 'Santé'])
  // Un compte d'avant n'est pas réinterrogé.
  await expect(page.getByRole('heading', { name: 'La journée de Rex' })).toBeVisible()
  const mission = page.getByRole('region', { name: 'Sa mission' })
  await expect(mission).toBeInViewport()
  const [top, outings] = [await mission.boundingBox(), await page.getByRole('region', { name: 'Ensuite, aujourd’hui' }).boundingBox()]
  expect(top!.y).toBeLessThan(outings!.y)
  for (const [tab, title] of [['Apprendre', /^Le chemin d/], ['Journal', 'Le journal de Rex'], ['Santé', 'Santé']] as const) {
    await tabBar(page).getByRole('link', { name: tab }).click()
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible()
    await expect(page.getByText(/la carte|boutique|en direct/i)).toHaveCount(0)
  }
})

test('T-136 · une balade déjà enregistrée reste dans le Journal, avec son tracé au serveur', async ({ context }) => {
  const { page, user } = await open(context)
  const before = await serverDoc(user.uid, 'entries/balade-e2e')
  await tabBar(page).getByRole('link', { name: 'Journal' }).click()
  await expect(page.getByText('Premier bain dans la Seine')).toBeVisible()
  await page.getByRole('button', { name: 'Sorties' }).click()
  await expect(page.getByText('Premier bain dans la Seine')).toHaveCount(0)
  await page.getByRole('link', { name: /Bords de Seine/ }).click()
  await expect(page.getByRole('heading', { name: 'Bords de Seine' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'En chiffres' })).toContainText('27')
  await expect(page.locator('.maplibregl-map')).toHaveCount(0)

  // La modifier garde son tracé.
  await page.getByRole('link', { name: 'Modifier' }).click()
  await page.getByRole('textbox').first().fill('Bords de Seine\nIl a nagé')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Il a nagé')).toBeVisible()
  await expect.poll(async () => JSON.stringify((await serverDoc(user.uid, 'entries/balade-e2e'))?.text)).toContain('Il a nagé')
  expect((await serverDoc(user.uid, 'entries/balade-e2e'))?.route).toEqual(before!.route)
})

test('T-100 · depuis Aujourd’hui, une sortie faite avec une balade ouvre la fiche de cette balade', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedLife(user)
  const slot = (value: string) => ({ mapValue: { fields: { matin: text(value) } } })
  await seedDoc(user.uid, 'entries/balade-e2e', { ...(await serverDoc(user.uid, 'entries/balade-e2e'))!, walkSlot: { mapValue: { fields: { date: text(day()), creneau: text('matin') } } } })
  await seedDoc(user.uid, `walks/${day()}`, { date: text(day()), done: slot('08:10') })
  const page = await context.newPage()
  await login(page, user)
  await page.getByRole('region', { name: 'Ensuite, aujourd’hui' }).getByRole('link', { name: /Sortie du matin, faite, 27/ }).click()
  await expect(page).toHaveURL(/#\/souvenir\/balade-e2e$/)
  await expect(page.getByRole('heading', { name: 'Bords de Seine' })).toBeVisible()
})

test('T-136 · les anciennes adresses de la carte mènent au Journal', async ({ context }) => {
  const { page } = await open(context)
  for (const [from, to] of [
    ['#/territoire?voir=souvenirs', /#\/journal\?voir=souvenirs$/],
    ['#/balades', /#\/journal\?voir=sorties$/],
    ['#/territoire?balade=balade-e2e', /#\/souvenir\/balade-e2e$/],
    ['#/souvenir/balade-e2e/revoir', /#\/souvenir\/balade-e2e$/],
    ['#/billy', /#\/apprendre$/],
  ] as const) {
    await goHash(page, from)
    await expect(page).toHaveURL(to)
  }
})

test('T-136 · noter une sortie, dire comment c’était, la supprimer', async ({ context }) => {
  const { page, user } = await open(context)
  const outings = page.getByRole('region', { name: 'Ensuite, aujourd’hui' })
  await outings.getByRole('button', { name: 'Noter la sortie du matin' }).click()
  const sheet = page.getByRole('dialog')
  await sheet.getByRole('radio', { name: /^25/ }).click()
  await sheet.getByRole('button', { name: 'C’est noté' }).click()
  await outings.getByRole('link', { name: /Sortie du matin, faite, 25/ }).click()
  await page.getByRole('button', { name: 'Super' }).click()
  await expect(page.getByRole('button', { name: 'Super', pressed: true })).toBeVisible()
  await expect.poll(async () => JSON.stringify((await serverDoc(user.uid, `walks/${day()}`))?.feelings)).toContain('super')
  await page.getByRole('button', { name: 'Supprimer cette sortie' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click()
  await expect(outings.getByRole('button', { name: 'Noter la sortie du matin' })).toBeVisible()
  await expect.poll(async () => JSON.stringify(await serverDoc(user.uid, `walks/${day()}`))).not.toContain('super')
})
