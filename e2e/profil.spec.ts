import { expect, test } from '@playwright/test'
import { goHash, login, skipOpening } from './app'
import { newUser, patchProfile, seedProfile, serverProfile } from './emulator'

// « Modifier le profil » ne change que ce qui est dans son formulaire : le reste du profil était effacé.

const text = (value: string) => ({ stringValue: value })
const list = (...values: string[]) => ({ arrayValue: { values: values.map(text) } })
const map = (fields: Record<string, unknown>) => ({ mapValue: { fields } })

/** Dans le formulaire. */
const FORM = {
  name: text('Rex'),
  breed: text('Labrador'),
  birthDate: text('2026-05-13'),
  adoptionDate: text('2026-07-10'),
  chip: text('250269000000000'),
  vet: map({ name: text('Dr Test'), phone: text('0100000000') }),
  feeding: map({ gramsPerDay: { integerValue: '300' }, meals: { arrayValue: { values: [map({ label: text('Matin'), time: text('08:00') })] } } }),
}

/** Hors du formulaire : questionnaire, réglages, boutique, compétences choisies. */
const REST = {
  sex: text('male'),
  neutered: text('non'),
  origin: text('elevage'),
  vaccineName: text('CHPPiL'),
  rabies: text('non'),
  antiparasiteType: text('pipette'),
  healthNotes: text('Oreilles à surveiller'),
  allergies: text('Poulet'),
  foodType: text('croquettes'),
  foodBrand: text('Marque'),
  treats: text('Fromage'),
  games: list('balle'),
  housing: text('appartement'),
  garden: text('non'),
  aloneTime: text('2h'),
  walksPerDay: text('3'),
  household: text('Un chat'),
  homeMood: text('calme'),
  fears: list('bruit'),
  fearsOther: text('Les bus'),
  traits: list('craintif'),
  walkTimes: map({ matin: text('07:30') }),
  notifications: map({ sortie: { booleanValue: true } }),
  activeSkills: list('rappel', 'laisse'),
  cosmetics: map({ collier: text('rouge') }),
  passwordPromptDone: { booleanValue: true },
  walkPhotos: { booleanValue: true },
  questionnaire: map({ answers: map({ identite: text('ok') }) }),
}

test('Modifier le profil garde tout ce qui n’est pas dans le formulaire, et efface un champ vidé', async ({ context }) => {
  await skipOpening(context)
  const user = await newUser()
  await seedProfile(user.uid)
  await patchProfile(user.uid, { ...FORM, ...REST })
  const page = await context.newPage()
  await login(page, user)
  const before = await serverProfile(user.uid)

  await goHash(page, '#/profil/modifier')
  await page.getByLabel('Race').fill('Croisé labrador')
  await page.getByLabel(/Numéro de puce/).fill('')
  await page.getByRole('button', { name: 'Enregistrer' }).click()

  await expect.poll(async () => (await serverProfile(user.uid)).breed).toEqual(text('Croisé labrador'))
  const { chip, ...kept } = before
  expect(chip).toEqual(FORM.chip)
  expect(await serverProfile(user.uid)).toEqual({ ...kept, breed: text('Croisé labrador') })
})
