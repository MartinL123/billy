import { expect, test, type BrowserContext } from '@playwright/test'
import { login, skipOpening } from './app'
import { newUser, seedProfile } from './emulator'

// T-143 : Billy bouge dans les dessins, brièvement, et jamais avec « Réduire les animations ».

async function home(context: BrowserContext, reducedMotion: 'reduce' | 'no-preference') {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  const page = await context.newPage()
  await page.emulateMedia({ reducedMotion })
  await login(page, user)
  const scene = page.locator('main svg.scene').first()
  await expect(scene).toBeVisible()
  /** La fin de chaque animation du dessin, en millisecondes. */
  const ends = () => scene.evaluate((svg) => svg.getAnimations({ subtree: true }).map((a) => Number(a.effect!.getComputedTiming().endTime)))
  return { page, scene, ends }
}

test('T-143 · Le dessin bouge moins de 5 secondes, et recommence quand on le touche', async ({ context }) => {
  const { scene, ends } = await home(context, 'no-preference')
  await scene.click()
  await expect(scene).toHaveClass(/scene-neuve/)
  const all = await ends()
  expect(all.length).toBeGreaterThan(0)
  expect(Math.max(...all)).toBeLessThan(5000)
})

test('T-143 · « Réduire les animations » : rien ne bouge', async ({ context }) => {
  const { scene, ends } = await home(context, 'reduce')
  await scene.click()
  expect(await ends()).toEqual([])
  await expect(scene).toBeVisible()
})
