import { expect, test, type BrowserContext } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, patchProfile, seedDoc, seedProfile, serverDocs } from './emulator'

// T-143 : le temps dehors de la semaine, le mois en image, et le rappel du soir. La date est figée (mercredi 30 décembre 2026).

const text = (stringValue: string) => ({ stringValue })
const list = (values: unknown[] = []) => ({ arrayValue: values.length ? { values } : {} })
const NOW = new Date('2026-12-30T11:00:00+01:00')

const outing = (uid: string, date: string, minutes: number) =>
  seedDoc(uid, `walks/${date}`, { date: text(date), done: { mapValue: { fields: { matin: text('08:00') } } }, noted: { mapValue: { fields: { matin: { integerValue: String(minutes) } } } } })

/** Une image de couleur, dessinée par le navigateur du test. */
const draw = (color: string) => {
  const c = document.createElement('canvas')
  c.width = 800
  c.height = 600
  const ctx = c.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 800, 600)
  return c.toDataURL('image/jpeg').split(',')[1]!
}

async function account(context: BrowserContext) {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await patchProfile(user.uid, { name: text('Rex'), birthDate: text('2026-05-13') })
  const page = await context.newPage()
  await page.clock.setFixedTime(NOW)
  return { user, page }
}

test('T-143 · la semaine en un chiffre, et le mois en image', async ({ context }) => {
  const { user, page } = await account(context)
  await context.addInitScript(() => {
    const w = window as unknown as { shared: string[] }
    w.shared = []
    navigator.canShare = () => true
    navigator.share = async (data) => void w.shared.push(`${data!.files![0]!.name} ${data!.files![0]!.size > 10_000}`)
  })
  await outing(user.uid, '2026-12-28', 25)
  await outing(user.uid, '2026-12-29', 40)
  await outing(user.uid, '2026-12-20', 60)
  await outing(user.uid, '2026-11-20', 30)
  for (const [i, color] of ['#c48a52', '#6b8f5a', '#4a77a8'].entries()) {
    await seedDoc(user.uid, `files/p${i}`, { mimeType: text('image/jpeg'), size: { integerValue: '1000' }, kind: text('photo'), data: { bytesValue: await page.evaluate(draw, color) } })
    await seedDoc(user.uid, `entries/m${i}`, { date: text(`2026-12-${10 + i}`), text: text(`Moment ${i}`), tags: list(), photos: list([{ mapValue: { fields: { fileId: text(`p${i}`), thumbFileId: text(`p${i}`) } } }]) })
  }
  await seedDoc(user.uid, 'weights/w1', { date: text('2026-12-01'), kg: { doubleValue: 12.4 } })
  await seedDoc(user.uid, 'weights/w2', { date: text('2026-12-20'), kg: { doubleValue: 14.1 } })
  await login(page, user)
  await goHash(page, '#/journal')
  const brief = page.getByRole('region', { name: 'En bref' })
  await expect(brief).toContainText(/1\sh\s05\s*dehors cette semaine\s*En 2 sorties/)
  await brief.getByRole('link', { name: /Décembre avec Rex.*3 photos/ }).click()
  await expect(page.getByRole('heading', { name: 'Décembre avec Rex' })).toBeVisible()
  await expect(page.getByRole('img', { name: /^Image du mois/ })).toHaveAccessibleName(/2\sh\s05 dehors, 3 souvenirs/)
  await expect(page.getByRole('button', { name: 'Partager' })).toBeInViewport()
  await page.getByRole('button', { name: 'Partager' }).click()
  expect(await page.evaluate(() => (window as unknown as { shared: string[] }).shared)).toEqual(['flair-2026-12.jpg true'])
  await expect(page.getByText('De 12,4 à 14,1')).toBeVisible()
  await expect(page.getByRole('link', { name: /Ouvrir le souvenir/ })).toHaveCount(3)
  // Un autre mois, sans photo ; puis un mois sans rien : retour au Journal.
  await page.getByRole('link', { name: 'Novembre' }).click()
  await expect(page.getByRole('heading', { name: 'Novembre avec Rex' })).toBeVisible()
  await expect(page.getByRole('img', { name: /^Image du mois/ })).toBeVisible()
  await goHash(page, '#/journal/mois/2026-02')
  await expect(page.getByRole('heading', { name: /Le journal de Rex/ })).toBeVisible()
})

test('T-143 · le rappel du soir : sur iPhone, il faut d’abord l’écran d’accueil', async ({ context }) => {
  const { user, page } = await account(context)
  await login(page, user)
  await goHash(page, '#/profil')
  await page.getByRole('link', { name: /Le rappel du soir/ }).click()
  await expect(page.getByRole('switch')).toHaveCount(0)
  await expect(page.getByText('Un moment avec Rex')).toBeVisible()
  await page.getByRole('link', { name: 'Voir comment faire' }).click()
  await expect(page.getByRole('heading', { name: /Mettre Billy Flair sur votre téléphone/ })).toBeVisible()
})

test('T-143 · le rappel du soir s’allume, se retrouve allumé, et s’éteint', async ({ context }) => {
  const { user, page } = await account(context)
  // Les notifications du téléphone, simulées : l'accord au premier toucher, un abonnement gardé par la page.
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: true })
    let permission = 'default'
    let current: unknown = null
    const N = function () {} as unknown as Record<string, unknown>
    Object.defineProperty(N, 'permission', { get: () => permission })
    N.requestPermission = async () => (permission = 'granted')
    Object.defineProperty(window, 'Notification', { value: N, configurable: true })
    Object.defineProperty(window, 'PushManager', { value: function () {}, configurable: true })
    const sub = { toJSON: () => ({ endpoint: 'https://exemple.fr/abonnement', keys: {} }), unsubscribe: async () => ((current = null), true) }
    const registration = { active: {}, pushManager: { getSubscription: async () => current, subscribe: async () => (current = sub) } }
    Object.defineProperty(navigator, 'serviceWorker', { value: { getRegistration: async () => registration, ready: Promise.resolve(registration), register: async () => registration, addEventListener() {}, removeEventListener() {} }, configurable: true })
  })
  await login(page, user)
  await goHash(page, '#/profil/rappel')
  const toggle = page.getByRole('switch', { name: 'Me rappeler le soir' })
  await expect(toggle).not.toBeChecked()
  await toggle.click()
  await expect(page.getByRole('status')).toContainText('C’est noté')
  await expect.poll(async () => (await serverDocs(user.uid, 'push')).length).toBe(1)
  await goHash(page, '#/profil')
  await page.getByRole('link', { name: /Le rappel du soir/ }).click()
  await expect(toggle).toBeChecked()
  await toggle.click()
  await expect(page.getByRole('status')).toContainText('éteint')
  await expect.poll(async () => (await serverDocs(user.uid, 'push')).length).toBe(0)
})
