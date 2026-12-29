import { expect, test, type Page } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, seedDoc, seedProfile } from './emulator'

// T-135 : à l'ouverture, seuls les jours récents des suivis sont relus au serveur ; le reste vient de l'appareil.

const day = (back: number) => new Date(Date.now() - back * 86_400_000).toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' })
const text = (stringValue: string) => ({ stringValue })
const outing = (date: string, minutes: number) => ({
  date: text(date),
  done: { mapValue: { fields: { matin: text('08:00') } } },
  noted: { mapValue: { fields: { matin: { integerValue: String(minutes) } } } },
})
const [OLD, RECENT] = [day(30), day(2)]

async function minutes(page: Page, date: string, expected: number) {
  await goHash(page, `#/sortie/${encodeURIComponent(`${date}:matin`)}`)
  await expect(page.getByText(new RegExp(`(^|\\D)${expected}\\s*min`)).first()).toBeVisible()
}

test('T-135 · les vieilles sorties viennent de l’appareil, les récentes du serveur, et tout est relu chaque semaine', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await seedDoc(user.uid, `walks/${OLD}`, outing(OLD, 21))
  await seedDoc(user.uid, `walks/${RECENT}`, outing(RECENT, 22))
  const page = await context.newPage()
  await login(page, user)
  await minutes(page, OLD, 21)
  await minutes(page, RECENT, 22)
  const mark = () => page.evaluate((uid) => localStorage.getItem(`billy.relecture.${uid}.walks`), user.uid)
  await expect.poll(mark).toContain('"count":2')

  // App fermée, un autre appareil change les deux : la récente se voit tout de suite, la vieille pas encore (elle n'est pas relue).
  await page.close()
  await seedDoc(user.uid, `walks/${OLD}`, outing(OLD, 31))
  await seedDoc(user.uid, `walks/${RECENT}`, outing(RECENT, 32))
  const again = await context.newPage()
  await again.goto('./')
  await minutes(again, RECENT, 32)
  await minutes(again, OLD, 21)

  // Une semaine plus tard, tout est relu.
  await again.evaluate(([uid, on]) => localStorage.setItem(`billy.relecture.${uid}.walks`, JSON.stringify({ on, count: 2 })), [user.uid, day(8)])
  await again.reload()
  await minutes(again, OLD, 31)

  // La mémoire de l'appareil a perdu des sorties : tout est relu, sans attendre.
  await again.evaluate(([uid, on]) => localStorage.setItem(`billy.relecture.${uid}.walks`, JSON.stringify({ on, count: 9 })), [user.uid, day(0)])
  await seedDoc(user.uid, `walks/${OLD}`, outing(OLD, 41))
  await again.reload()
  await minutes(again, OLD, 41)
})
