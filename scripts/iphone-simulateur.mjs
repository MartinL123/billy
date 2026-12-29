// T-142 : ouvre Flair dans le vrai Safari d'un iPhone simulé (Mac avec Xcode, ou GitHub Actions : iphone.yml), avec le
// compte de démonstration des émulateurs. Prend une capture de chaque écran et échoue si un écran est vide ou dépasse.
import { mkdirSync, writeFileSync } from 'node:fs'

const DRIVER = 'http://127.0.0.1:4444'
const SITE = process.env.SITE ?? 'http://127.0.0.1:4179/billy/'
const OUT = 'iphone-captures'
const ROUTES = ['/', '/apprendre', '/journal', '/sante', '/mission', '/noter', '/profil', '/profil/modifier', '/sante/poids', '/sante/evenements', '/evenement/nouveau', '/document/nouveau', '/competence/rappel']

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
async function call(method, path, body) {
  const response = await fetch(`${DRIVER}${path}`, { method, headers: { 'Content-Type': 'application/json' }, ...(body ? { body: JSON.stringify(body) } : {}) })
  const { value } = await response.json()
  if (!response.ok) throw new Error(`${method} ${path} : ${value?.error} ${value?.message}`)
  return value
}

const created = await call('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'Safari', platformName: 'iOS', 'safari:useSimulator': true, 'safari:deviceType': 'iPhone' } } })
const session = `/session/${created.sessionId}`
console.log('Appareil :', JSON.stringify(created.capabilities))
const js = (script, ...args) => call('POST', `${session}/execute/sync`, { script, args })
const until = async (what, script, ms = 60_000) => {
  for (const end = Date.now() + ms; Date.now() < end; await wait(500)) if (await js(script)) return
  throw new Error(`Jamais arrivé : ${what}. À l'écran : ${await js('return document.body.innerText.slice(0, 300)')}`)
}
const shot = async (name) => writeFileSync(`${OUT}/${name}.png`, Buffer.from(await call('GET', `${session}/screenshot`), 'base64'))
const element = async (css) => Object.values(await call('POST', `${session}/element`, { using: 'css selector', value: css }))[0]
// Le clavier de l'iPhone simulé met un moment à s'ouvrir : on relit le champ, et on recommence si rien n'est arrivé.
const type = async (css, text) => {
  let read = ''
  for (let i = 0; i < 4; i++) {
    const id = await element(css)
    await call('POST', `${session}/element/${id}/click`, {})
    await wait(1200)
    await call('POST', `${session}/element/${id}/value`, { text })
    await wait(500)
    read = await js('return document.querySelector(arguments[0]).value', css)
    if (read === text) return
    console.log(`Champ ${css} : « ${read} » au lieu de « ${text} », essai ${i + 1}`)
    await call('POST', `${session}/element/${id}/clear`, {})
  }
  throw new Error(`Champ ${css} : la saisie n'arrive pas (« ${read} »)`)
}
const press = (text) => js(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes(arguments[0])).click()`, text)

mkdirSync(OUT, { recursive: true })
const faults = []
try {
  await call('POST', `${session}/url`, { url: SITE })
  await until('l’accueil', `return document.body.innerText.includes('déjà un compte')`)
  await shot('00-porte')
  await press('déjà un compte')
  await until('la connexion', `return !!document.querySelector('input[autocomplete=current-password]')`)
  await type('input[type=email]', 'demo@flair.test')
  await type('input[autocomplete=current-password]', 'oslo-demo')
  await press('Se connecter')
  await until('les données', `return !document.querySelector('input[type=email]') && document.body.innerText.length > 40 && !document.querySelector('[aria-label=Chargement]')`)
  await wait(2000)
  await shot('01-apres-connexion')
  for (const [i, route] of ROUTES.entries()) {
    await js('location.hash = arguments[0]', route)
    await wait(1200)
    const seen = await js(`return { at: location.hash, text: document.body.innerText.trim().length, wide: document.documentElement.scrollWidth - document.documentElement.clientWidth }`)
    if (seen.at !== `#${route}`) faults.push(`${route} : arrivé sur ${seen.at}`)
    if (seen.text < 30) faults.push(`${route} : écran vide`)
    if (seen.wide > 1) faults.push(`${route} : dépasse de ${seen.wide} px`)
    await shot(`${String(i + 2).padStart(2, '0')}${route.replaceAll('/', '-')}`)
  }
  // Écrire pour de vrai avec le clavier de l'iPhone : un souvenir, relu dans le Journal après un rechargement.
  await js('location.hash = "/noter"')
  await until('Un souvenir', `return !!document.querySelector('textarea')`)
  await type('textarea', 'Essai Safari')
  await shot('20-saisie')
  await press('Enregistrer')
  await until('le retour', `return !location.hash.includes('noter')`)
  await js('location.hash = "/journal"')
  await wait(800)
  await call('POST', `${session}/refresh`, {})
  await until('le souvenir après rechargement', `return document.body.innerText.includes('Essai Safari')`)
  await shot('21-relu')
} catch (error) {
  faults.push(error.message)
  await shot('99-erreur').catch(() => undefined)
} finally {
  await call('DELETE', session).catch(() => undefined)
}
console.log(faults.length ? `Défauts :\n${faults.join('\n')}` : 'Tout s’ouvre dans Safari sur iPhone.')
process.exit(faults.length ? 1 : 0)
