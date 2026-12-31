import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, patchProfile, seedProfile } from './emulator'

// R-056 : avec un texte agrandi dans les réglages de l'iPhone, rien ne sort de l'écran et rien ne se chevauche.

const meal = (time: string, label: string) => ({ mapValue: { fields: { time: { stringValue: time }, label: { stringValue: label } } } })
const SCREENS = ['/', '/apprendre', '/journal', '/sante', '/sante/repas', '/installer', '/evenement/nouveau', '/exercice?competence=rappel', '/profil', '/profil/modifier', '/jeux', '/noter']

test('R-056 · texte agrandi : tout reste dans l’écran, jusqu’aux tailles d’accessibilité', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await patchProfile(user.uid, { feeding: { mapValue: { fields: { dailyGrams: { integerValue: '330' }, meals: { arrayValue: { values: [meal('07:30', 'Matin'), meal('12:30', 'Midi'), meal('19:30', 'Soir')] } } } } } })
  const page = await context.newPage()
  await login(page, user)

  for (const size of [23, 28, 40]) {
    await page.evaluate((px) => {
      document.documentElement.style.setProperty('font-size', `${px}px`, 'important')
      window.dispatchEvent(new Event('resize'))
    }, size)
    for (const screen of SCREENS) {
      await goHash(page, `#${screen}`)
      await expect(page.locator('h1').first()).toBeVisible()
      const outside = () =>
        page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>('#root *')]
            .filter((el) => {
              if (el.closest('svg, [aria-hidden=true], .sr-only, .scroll-row')) return false
              // Le texte lui-même, pas sa boîte : c'est lui qui se coupe.
              return [...el.childNodes].some((node) => {
                if (node.nodeType !== 3 || !node.textContent!.trim()) return false
                const range = document.createRange()
                range.selectNodeContents(node)
                const text = range.getBoundingClientRect()
                return text.width > 0 && (text.right > innerWidth + 1 || text.left < -1)
              })
            })
            .map((el) => el.innerText.slice(0, 40)),
        )
      await expect.poll(outside, { message: `${screen} à ${size} px`, timeout: 5_000 }).toEqual([])
    }
    // Les trois heures de repas ne se touchent pas.
    await goHash(page, '#/sante/repas')
    const boxes = await Promise.all(['7 h 30', '12 h 30', '19 h 30'].map((t) => page.getByText(t, { exact: true }).boundingBox()))
    for (const [a, b] of [[0, 1], [1, 2]] as const) expect(boxes[a]!.x + boxes[a]!.width <= boxes[b]!.x || boxes[a]!.y + boxes[a]!.height <= boxes[b]!.y + 1).toBe(true)
  }
})
