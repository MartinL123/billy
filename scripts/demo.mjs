// T-129 : remplit un compte de démonstration dans les ÉMULATEURS (jamais dans le vrai projet) pour filmer l'app :
// Oslo, un chien inventé, avec 6 semaines de vie. Les dates suivent toujours le jour où on le lance.
// Usage : npm run emulators, puis npm run demo, puis npm run dev:emu (voir docs/setup/demo.md).
import { createServer } from 'vite'

const AUTH = 'http://127.0.0.1:9099'
const STORE = 'http://127.0.0.1:8080/v1/projects/demo-billy/databases/(default)/documents'
export const DEMO_USER = { email: 'demo@flair.test', password: 'oslo-demo' }

// Les règles de l'app elle-même (brouillard, tracés, questionnaire), chargées par Vite : la démo suit le code.
const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
const load = (path) => vite.ssrLoadModule(path)
const [{ addDays, todayISO }, { revealedCells, freshCells }, { routeDistance, storeRoute }, { buildTrack }, { STEPS }] = await Promise.all(
  ['dates', 'fog', 'route', 'track', 'questionnaire'].map((name) => load(`/src/lib/${name}.ts`)),
)

const today = todayISO()
const day = (offset) => addDays(today, offset)
/** « HH:MM » ce jour-là, à l'heure de l'ordinateur. */
const moment = (date, time) => new Date(`${date}T${time}:00`)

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
const docs = []
const put = (path, data) => docs.push([path, data])

// ——— Le chien ———
const skills = { lien: 'dehors', calme: 'maison', soins: 'maison', laisse: 'maison', rappel: 'maison', manieres: 'dehors', nouveaute: 'maison', ville: 'non', rencontres: 'maison', congeneres: 'non' }
const answers = Object.fromEntries(STEPS.map((s) => [s.id, skills[s.id] ?? 'ok']))
const birth = day(-158)
const adoption = day(-96)
put('dog/billy', {
  name: 'Oslo', birthDate: birth, adoptionDate: adoption, breed: 'Croisé labrador', sex: 'Mâle', neutered: 'Non', origin: 'Particulier',
  vet: { name: 'Clinique des Tilleuls', phone: '01 99 00 12 34' }, trainer: { name: 'Camille, éducatrice', phone: '01 99 00 56 78' },
  feeding: { gramsPerDay: 330, meals: [{ label: 'Matin', time: '07:30' }, { label: 'Midi', time: '12:30' }, { label: 'Soir', time: '19:30' }] },
  traits: ['chiot', 'craintif'], treats: 'Fromage', games: ['Balle', 'Corde'], housing: 'Appartement', garden: 'Non', aloneTime: 'Moins de 2 h', walksPerDay: '3', household: 'En couple', homeMood: 'Joueur',
  reactions: [{ situation: 'il entend les bruits de la ville', reaction: 'inquiet', bossId: 'ville' }, { situation: 'il croise un autre chien', reaction: 'inquiet', bossId: 'congeneres' }, { situation: 'il croise des enfants', reaction: 'aise', bossId: 'rencontres' }],
  activeSkills: ['rappel', 'laisse', 'ville'],
  questionnaire: { answers, startedAt: `${adoption}T10:00:00.000Z`, essentialsAt: `${adoption}T10:05:00.000Z`, completedAt: `${adoption}T10:20:00.000Z` },
  passwordPromptDone: true, bonesBackfilled: today, fogBackfilled: today, fog25Backfilled: today, filesKindBackfilled: today, seedVersion: 3,
})

// ——— Santé ———
const event = (id, title, type, date, more = {}) => put(`events/${id}`, { title, type, date, recurrence: 'none', done: false, ...more })
const done = (date) => ({ done: true, doneAt: date })
event('vaccin-1', 'Vaccin', 'vaccin', day(-89), done(day(-89)))
event('vaccin-2', 'Rappel de vaccin', 'vaccin', day(-61), done(day(-61)))
event('vaccin-3', 'Vaccin annuel', 'vaccin', day(304), { recurrence: 'yearly' })
event('vermifuge-1', 'Vermifuge', 'vermifuge', day(-54), { recurrence: 'quarterly', nextId: 'vermifuge-2', ...done(day(-54)) })
event('vermifuge-2', 'Vermifuge', 'vermifuge', day(37), { recurrence: 'quarterly' })
event('puces-1', 'Antiparasitaire', 'antiparasitaire', day(-26), { recurrence: 'monthly', nextId: 'puces-2', ...done(day(-26)) })
event('puces-2', 'Antiparasitaire', 'antiparasitaire', day(4), { recurrence: 'monthly' })
event('veto', 'Visite de contrôle', 'veto', day(9), { time: '17:30' })
event('educ', 'Séance avec Camille', 'educateur', day(5), { time: '10:00' })
;[[-96, 7.9], [-82, 9.6], [-68, 11.4], [-54, 13.1], [-40, 14.7], [-26, 16.2], [-9, 17.8]].forEach(([d, kg], i) => put(`weights/pesee-${i}`, { date: day(d), kg }))

// ——— Balades : des boucles dans un grand bois public, loin de chez quiconque ———
const WOOD = { lat: 48.8318, lng: 2.4482 }
const PER_LAT = 111_320
const perLng = PER_LAT * Math.cos((WOOD.lat * Math.PI) / 180)
/** Une boucle souple de `meters` environ, toujours la même pour un même numéro. */
function loop(n, meters) {
  const radius = meters / (2 * Math.PI)
  const turn = n * 2.4
  // Trois entrées du bois, à quelques centaines de mètres l'une de l'autre.
  const gate = [[0, 0], [420, -260], [-380, -330]][n % 3]
  const [cx, cy] = [gate[0] + Math.cos(turn) * radius * 0.9, gate[1] + Math.sin(turn) * radius * 0.9]
  const count = 140
  const at = (i) => {
    const a = (i / count) * 2 * Math.PI + turn + Math.PI
    const r = radius * (1 + 0.16 * Math.sin(2 * a + n) + 0.09 * Math.sin(3 * a + 2 * n))
    return [WOOD.lat + (cy + r * Math.sin(a)) / PER_LAT, WOOD.lng + (cx + r * Math.cos(a)) / perLng]
  }
  return Array.from({ length: count + 1 }, (_, i) => at(i))
}
const TIMES = { matin: '08:05', midi: '13:10', soir: '18:50' }
const NAMES = { matin: 'Balade du matin', midi: 'Balade de midi', soir: 'Balade du soir' }
const known = new Set()
const zones = new Map()
const walks = [
  [-41, 'soir', 700], [-38, 'matin', 800], [-36, 'soir', 900], [-33, 'matin', 850], [-31, 'midi', 950], [-28, 'matin', 1100], [-26, 'soir', 900],
  [-23, 'matin', 1200], [-21, 'soir', 1000], [-19, 'matin', 1300], [-16, 'midi', 1150], [-14, 'matin', 1400], [-12, 'soir', 1200], [-10, 'matin', 1500],
  [-7, 'matin', 1450, 'La grande boucle du bois'], [-5, 'soir', 1300], [-3, 'matin', 1600, 'Première rencontre avec Nala'], [-1, 'matin', 1500],
]
const STORIES = {
  '-41': 'Sa première vraie balade. Il a tout reniflé !',
  '-28': 'Il est resté calme quand le bus est passé.',
  '-14': 'Rappel réussi trois fois de suite près de la clairière.',
  '-7': 'Un grand tour, puis une longue sieste.',
  '-3': 'Il a joué dix minutes avec Nala, puis il est revenu tout seul.',
}
const doneBy = {}
walks.forEach(([offset, slot, meters, name], n) => {
  const date = day(offset)
  const points = loop(n, meters)
  const distanceM = Math.round(routeDistance(points))
  const durationMin = Math.round(distanceM / 52)
  const start = moment(date, TIMES[slot])
  const end = new Date(start.getTime() + durationMin * 60_000)
  const timed = points.map(([lat, lng], i) => ({ lat, lng, time: new Date(start.getTime() + (i / (points.length - 1)) * durationMin * 60_000).toISOString() }))
  const spot = points[70]
  const moments = offset === -3 ? [{ lat: spot[0], lng: spot[1], type: 'rencontre' }] : offset === -14 ? [{ lat: spot[0], lng: spot[1], type: 'rappel' }] : offset === -7 ? [{ lat: spot[0], lng: spot[1], type: 'reniflage' }] : []
  const route = storeRoute({ points, distanceM, durationMin, moments, source: 'gps', startTime: start.toISOString(), endTime: end.toISOString() })
  put(`entries/balade-${n}`, {
    date, text: name ?? NAMES[slot], tags: [], photos: [], createdAt: end.toISOString(), source: 'gps', importKey: `demo-${n}`, commune: 'Paris', photosSearchedAt: end.toISOString(),
    walkSlot: { date, creneau: slot }, route: { ...route, track: buildTrack(timed, start.toISOString()) },
  })
  if (STORIES[offset]) put(`entries/souvenir-${n}`, { date, text: STORIES[offset], tags: [], photos: [], createdAt: new Date(end.getTime() + 600_000).toISOString(), feeling: 'super' })
  ;(doneBy[date] ??= { done: {}, noted: {} }).done[slot] = TIMES[slot]
  for (const [zone, cells] of freshCells(revealedCells(points.map(([lat, lng]) => ({ lat, lng }))), known)) {
    cells.forEach((c) => known.add(c))
    zones.set(zone, [...(zones.get(zone) ?? []), ...cells])
  }
})
for (const [zone, cells] of zones) put(`fog25/${zone}`, { cells })

// Les autres sorties, notées sans tracé.
for (let offset = -41; offset < 0; offset++) {
  const date = day(offset)
  const entry = (doneBy[date] ??= { done: {}, noted: {} })
  for (const slot of ['matin', 'midi', 'soir']) {
    if (entry.done[slot] || (offset * 7 + slot.length) % 5 === 0) continue
    entry.done[slot] = TIMES[slot]
    entry.noted[slot] = 12 + ((-offset * 3 + slot.length) % 9)
  }
}
for (const [date, d] of Object.entries(doneBy)) put(`walks/${date}`, { date, ...d })

// ——— Éducation ———
const validations = (level, offsets) => offsets.map((o) => ({ level, date: day(o) }))
const progress = { lien: [3, [1, 2], [-20, -17, -15]], calme: [2, [1], [-24, -18, -13]], soins: [1, [1], []], laisse: [2, [1], [-22, -12, -8]], rappel: [2, [1], [-19, -14, -6]], manieres: [2, [1, 2], []], nouveaute: [1, [1], []], ville: [1, [], [-11, -9, -4]], rencontres: [1, [1], []] }
for (const [id, [level, preApp, dates]] of Object.entries(progress)) {
  const next = id === 'rappel' ? validations(level + 1, [-2, -1]) : id === 'laisse' ? validations(level + 1, [-3]) : []
  put(`bossProgress/${id}`, { level, preApp, masteryPlaces: [], validations: [...(dates.length ? validations(level, dates) : []), ...next] })
}
// Les étapes gagnées avec l'app, dans « Ses progrès ».
for (const [bossId, level, offset] of [['lien', 3, -15], ['calme', 2, -13], ['laisse', 2, -8], ['rappel', 2, -6], ['ville', 1, -4]]) {
  put(`xpLog/palier-${bossId}-${level}`, { date: day(offset), kind: 'palier', xp: 50, bossId, createdAt: moment(day(offset), '18:20').toISOString() })
}
const MISSIONS = [['rappel-ping-pong', 'rappel'], ['laisse-arbre', 'laisse'], ['prenom', 'lien'], ['tapis', 'calme'], ['sons', 'ville'], ['touche', 'lien']]
const GOOD = [true, true, false, true, true]
for (let offset = -34, n = 0; offset < 0; offset++) {
  if (offset % 6 === 0) continue
  const [exerciseId, bossId] = MISSIONS[n++ % MISSIONS.length]
  const date = day(offset)
  const createdAt = moment(date, '18:10').toISOString()
  put(`dailyQuest/${date}`, { date, kind: 'exercice', bossId, exerciseId, done: true, skips: 0 })
  put(`sessions/seance-${date}`, { date, exerciseId, bossId, difficulty: 1, trials: GOOD, ate: true, suggestion: 'rester', decision: 'rester', xp: 15, createdAt })
  put(`xpLog/mission-${date}`, { date, kind: 'quete', xp: 15, bossId, createdAt })
}

// ——— Envoi, par paquets ———
for (let i = 0; i < docs.length; i += 200) {
  const writes = docs.slice(i, i + 200).map(([path, data]) => ({ update: { name: `projects/demo-billy/databases/(default)/documents/users/${uid}/${path}`, fields: fields(data) } }))
  const response = await fetch(`${STORE}:commit`, { method: 'POST', headers: owner, body: JSON.stringify({ writes }) })
  if (!response.ok) throw new Error(`Écriture refusée : ${await response.text()}`)
}
await vite.close()
console.log(`Oslo est prêt : ${docs.length} documents, ${walks.length} balades.\nConnexion : ${DEMO_USER.email} / ${DEMO_USER.password}`)
process.exit(0)
