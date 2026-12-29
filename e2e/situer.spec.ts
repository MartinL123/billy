import { test, expect, type Page } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, seedProfile } from './emulator'

// R-114 : « Me situer » centre la carte sur le point bleu, à chaque toucher, puis le point suit la position (2 min).
// Position simulée par Playwright (navigator.geolocation). Animations réduites : la caméra saute, pas d'attente.

const NANTES = { latitude: 47.2184, longitude: -1.5536, accuracy: 25 }
const me = (page: Page) => page.locator('[title="Vous êtes ici"]')

/** Le centre du point bleu, en px dans l'écran. */
async function dotAt(page: Page) {
  const box = (await me(page).boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test('R-114 · Me situer : la carte se centre sur moi à chaque toucher, le point suit', async ({ context }) => {
  await skipOpening(context)
  // Un fond de carte vide : le test ne dépend pas du réseau (tuiles OpenFreeMap).
  await context.route('https://tiles.openfreemap.org/**', (route) => route.fulfill({ json: { version: 8, sources: {}, layers: [] } }))
  await context.grantPermissions(['geolocation'])
  await context.setGeolocation(NANTES)
  const user = await newUser()
  await seedProfile(user.uid)
  const page = await context.newPage()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await login(page, user)
  await goHash(page, '#/territoire')

  const button = page.getByRole('button', { name: 'Me situer', exact: true })
  await button.click()
  await expect(me(page)).toBeVisible()
  // Au centre de la carte, entre les boutons du haut et le panneau (marges 130 / 460 sur 844 px).
  const first = await dotAt(page)
  expect(Math.abs(first.x - 195)).toBeLessThan(12)
  expect(first.y).toBeGreaterThan(150)
  expect(first.y).toBeLessThan(400)

  // La carte déplacée à la main, puis un nouveau toucher : elle revient sur moi, même sans que j'aie bougé.
  await page.mouse.move(195, 250)
  await page.mouse.down()
  await page.mouse.move(60, 120, { steps: 8 })
  await page.mouse.up()
  await expect.poll(async () => (await dotAt(page)).x).toBeLessThan(150)
  await button.click()
  await expect.poll(async () => Math.abs((await dotAt(page)).x - 195)).toBeLessThan(12)

  // Je marche : le point bleu suit (watchPosition, pendant 2 min).
  const before = await dotAt(page)
  // Plusieurs positions de suite, comme un vrai GPS : une seule peut tomber avant que le suivi soit branché.
  let north = 0.002
  await expect
    .poll(async () => {
      north += 0.0001
      await context.setGeolocation({ ...NANTES, latitude: NANTES.latitude + north })
      return (await dotAt(page)).y
    })
    .toBeLessThan(before.y - 20)
})
