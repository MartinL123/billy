import { expect, test, type Page } from '@playwright/test'
import { goHash, login, skipOpening, tabBar } from './app'
import { newUser, seedDoc, seedProfile, serverDoc, serverDocs } from './emulator'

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

test('T-135 · deux appareils et une coupure : rien ne se perd, tout se retrouve des deux côtés', async ({ context, browser, baseURL }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await seedDoc(user.uid, `walks/${OLD}`, outing(OLD, 21))
  await seedDoc(user.uid, `walks/${RECENT}`, outing(RECENT, 22))
  const first = await context.newPage()
  await login(first, user)
  await minutes(first, OLD, 21)
  await expect.poll(() => first.evaluate((uid) => localStorage.getItem(`billy.relecture.${uid}.walks`), user.uid)).toContain('"count":2')
  // Rouverte, l'app ne relit plus que les jours récents : c'est ce mode qui est essayé ici.
  await first.close()
  const phone = await context.newPage()
  await phone.goto('./')
  await minutes(phone, RECENT, 22)

  const other = await browser.newContext({ baseURL })
  await skipOpening(other)
  const tablet = await other.newPage()
  await login(tablet, user)
  await minutes(tablet, RECENT, 22)

  // Changée ailleurs pendant que l'app est ouverte : l'écran suit sans recharger.
  await seedDoc(user.uid, `walks/${RECENT}`, outing(RECENT, 33))
  await expect(phone.getByText(/(^|\D)33\s*min/).first()).toBeVisible()
  await expect(tablet.getByText(/(^|\D)33\s*min/).first()).toBeVisible()

  // Sans réseau : une sortie notée, l'app rouverte, tout est encore là, l'ancienne comprise.
  const servers = /:(8080|9099)\//
  await context.route(servers, (route) => route.abort())
  await phone.reload()
  await expect(phone.getByText(/(^|\D)33\s*min/).first()).toBeVisible({ timeout: 10_000 })
  await goHash(phone, '#/journal')
  await expect(tabBar(phone)).toBeVisible()
  await phone.getByRole('button', { name: 'Une sortie' }).click()
  await phone.getByRole('button', { name: 'C’est noté' }).click()
  await expect(phone.getByRole('dialog')).toHaveCount(0)
  expect(await serverDocs(user.uid, 'walks')).toHaveLength(2)
  await phone.reload()
  await minutes(phone, OLD, 21)
  await minutes(phone, RECENT, 33)

  // Le réseau revient : la sortie part, et l'autre appareil la montre.
  await context.unroute(servers)
  await phone.reload()
  await expect.poll(async () => (await serverDocs(user.uid, 'walks')).length, { timeout: 40_000 }).toBe(3)
  const today = await serverDoc(user.uid, `walks/${day(0)}`)
  const done = today?.done as { mapValue: { fields: Record<string, unknown> } }
  const [slot] = Object.keys(done.mapValue.fields)
  for (const page of [phone, tablet]) {
    await goHash(page, `#/sortie/${encodeURIComponent(`${day(0)}:${slot}`)}`)
    await expect(page.getByRole('button', { name: /Modifier|Supprimer|Effacer/ }).first()).toBeVisible()
  }
  await other.close()
})
