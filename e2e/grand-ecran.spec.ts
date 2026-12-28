import { expect, test } from '@playwright/test'
import { login, skipOpening, tabBar } from './app'
import { newUser, seedDoc, seedProfile, serverDoc } from './emulator'

// T-136 : iPad et ordinateur. Le même site, avec le menu à gauche ; dans le Journal, le souvenir touché s'ouvre à droite.

const text = (stringValue: string) => ({ stringValue })
const empty = { arrayValue: {} }

for (const [name, width, height, sideBySide] of [
  ['iPad debout', 820, 1180, false],
  ['ordinateur', 1440, 900, true],
] as const) {
  test(`T-136 · ${name} : menu à gauche, rien ne dépasse, le Journal`, async ({ context }) => {
    await skipOpening(context)
    const user = await newUser()
    await seedProfile(user.uid)
    const dog = (await serverDoc(user.uid, 'dog/billy'))!
    await seedDoc(user.uid, 'dog/billy', { ...dog, name: text('Rex'), questionnaire: { mapValue: { fields: { answers: { mapValue: {} }, essentialsAt: text('2026-10-20T10:00:00Z') } } } })
    await seedDoc(user.uid, 'entries/bain', { date: text('2026-11-02'), text: text('Premier bain dans la Seine'), tags: empty, photos: empty })
    await seedDoc(user.uid, 'entries/neige', { date: text('2026-11-01'), text: text('Première neige'), tags: empty, photos: empty })

    const page = await context.newPage()
    await page.setViewportSize({ width, height })
    await login(page, user)

    // Une seule navigation visible, collée au bord gauche et sur toute la hauteur.
    await expect(tabBar(page)).toHaveCount(1)
    for (const tab of ['Apprendre', 'Santé', 'Aujourd’hui', 'Journal']) {
      await tabBar(page).getByRole('link', { name: tab }).click()
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect((await tabBar(page).getByRole('link', { name: tab }).boundingBox())!.x).toBeLessThan(40)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
    }

    await page.getByRole('link', { name: /Première neige/ }).click()
    if (sideBySide) {
      // La liste reste là, et le souvenir est ouvert à côté.
      await expect(page.getByRole('heading', { name: 'Le journal de Rex' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Première neige' })).toBeVisible()
      await expect(page.getByRole('link', { name: /Premier bain/ })).toBeVisible()
    } else {
      await expect(page.getByRole('heading', { name: 'Le journal de Rex' })).toHaveCount(0)
      await expect(page.getByText('Première neige')).toBeVisible()
    }
  })
}
