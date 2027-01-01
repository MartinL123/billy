// T-129 : remplit un compte de démonstration dans les ÉMULATEURS (jamais dans le vrai projet) pour filmer l'app :
// Oslo, un chien inventé, avec 6 semaines de vie. Les dates suivent toujours le jour où on le lance.
// Usage : npm run emulators, puis npm run demo, puis npm run dev:emu (voir docs/setup/demo.md).
import { createServer } from 'vite'

const AUTH = 'http://127.0.0.1:9099'
const STORE = 'http://127.0.0.1:8080/v1/projects/demo-billy/databases/(default)/documents'
export const DEMO_USER = { email: 'demo@flair.test', password: 'oslo-demo' }

// La vie d'Oslo et les règles de l'app elle-même, chargées par Vite : la même que la démo sans compte.
const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const { osloDocs } = await vite.ssrLoadModule('/src/demo/oslo.ts')

// ——— Firestore par son API REST ———
const value = (v) => {
  if (v === null) return { nullValue: null }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(value) } }
  if (typeof v === 'object') return { mapValue: { fields: fields(v) } }
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (typeof v === 'boolean') return { booleanValue: v }
  return { stringValue: v }
}
const fields = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => [k, value(v)]))
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }

async function account() {
  const call = async (action) => {
    const response = await fetch(`${AUTH}/identitytoolkit.googleapis.com/v1/accounts:${action}?key=demo`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...DEMO_USER, returnSecureToken: true }) })
    return { ok: response.ok, body: await response.json() }
  }
  const created = await call('signUp')
  if (created.ok) return created.body.localId
  const known = await call('signInWithPassword')
  if (!known.ok) throw new Error(`Compte de démonstration impossible : ${known.body.error?.message}`)
  // Le compte existe déjà : on repart de zéro.
  await fetch(`${STORE.replace('/v1/', '/emulator/v1/')}/users/${known.body.localId}`, { method: 'DELETE', headers: owner })
  return known.body.localId
}

const uid = await account()
const docs = osloDocs()

// ——— Envoi, par paquets ———
for (let i = 0; i < docs.length; i += 200) {
  const writes = docs.slice(i, i + 200).map(([path, data]) => ({ update: { name: `projects/demo-billy/databases/(default)/documents/users/${uid}/${path}`, fields: fields(data) } }))
  const response = await fetch(`${STORE}:commit`, { method: 'POST', headers: owner, body: JSON.stringify({ writes }) })
  if (!response.ok) throw new Error(`Écriture refusée : ${await response.text()}`)
}
await vite.close()
console.log(`Oslo est prêt : ${docs.length} documents.\nConnexion : ${DEMO_USER.email} / ${DEMO_USER.password}`)
process.exit(0)
