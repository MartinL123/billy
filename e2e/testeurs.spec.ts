import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { FIRESTORE_URL, newUser, seedProfile } from './emulator'

// T-139 : le testeur dit oui, note un souvenir, et Martin voit sa semaine active ; rien d'autre.

const url = (path: string) => `${FIRESTORE_URL}/v1/projects/demo-billy/databases/(default)/documents/${path}`
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }
type Line = { fields?: { weeks?: { arrayValue?: { values?: { integerValue: string }[] } } } }
const line = async (uid: string) => {
  const r = await fetch(url(`testWeeks/${uid}`), { headers: owner })
  return r.ok ? ((await r.json()) as Line) : undefined
}
const weeks = async (uid: string) => (await line(uid))?.fields?.weeks?.arrayValue?.values?.map((v) => v.integerValue)

test('T-139 · oui, un souvenir, la semaine est active ; Martin la voit ; arrêter efface', async ({ page }) => {
  const user = await newUser()
  await seedProfile(user.uid)
  await skipOpening(page)
  await login(page, user)
  await goHash(page, '#/')
  await page.getByRole('button', { name: 'D’accord' }).click()
  await expect(page.getByRole('button', { name: 'D’accord' })).toBeHidden()
  await expect.poll(async () => Boolean(await line(user.uid))).toBe(true)
  expect(await weeks(user.uid)).toBeUndefined()

  // Un compte ordinaire ne voit pas la liste.
  await goHash(page, '#/testeurs')
  await expect(page.getByText('Cette page est réservée à Martin.')).toBeVisible()

  await goHash(page, '#/noter')
  await page.locator('textarea').first().fill('Premier bain')
  await page.locator('form button[type=submit]').last().click()
  await expect.poll(() => weeks(user.uid)).toEqual(['1'])

  await fetch(url(`admins/${user.uid}`), { method: 'PATCH', headers: owner, body: '{"fields":{}}' })
  await goHash(page, '#/testeurs')
  await page.reload()
  const card = page.getByRole('listitem').filter({ hasText: user.email })
  await expect(card.getByLabel(/Semaine 1\s: active/)).toBeVisible()
  await expect(page.getByText('Premier bain')).toHaveCount(0)
  await page.screenshot({ path: 'test-results/t139-liste.png' })

  await goHash(page, '#/confidentialite')
  await page.getByRole('button', { name: 'Ne plus partager' }).click()
  await expect.poll(() => line(user.uid)).toBeUndefined()
  await expect(page.getByRole('button', { name: 'Dire oui' })).toBeVisible()
})

test('T-139 · non merci : rien n’est envoyé et la question ne revient pas', async ({ page }) => {
  const user = await newUser()
  await seedProfile(user.uid)
  await skipOpening(page)
  await login(page, user)
  await goHash(page, '#/')
  await page.screenshot({ path: 'test-results/t139-question.png', fullPage: true })
  await page.getByRole('button', { name: 'Non merci' }).click()
  await expect(page.getByRole('button', { name: 'Non merci' })).toBeHidden()
  await page.reload()
  await expect(page.getByRole('link', { name: 'Commencer' }).first()).toBeVisible()
  await expect(page.getByRole('button', { name: 'Non merci' })).toBeHidden()
  expect(await line(user.uid)).toBeUndefined()
})
