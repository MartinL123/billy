import { execFile } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'

// T-140 : les deux vraies commandes, dans les émulateurs. Un projet à part : rien d'autre n'y est effacé.
const PROJECT = 'demo-sauvegarde'
const HOST = 'http://127.0.0.1:8080'
const ROOT = `projects/${PROJECT}/databases/(default)/documents`
const headers = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' }
const folder = mkdtempSync(join(tmpdir(), 'flair-'))

const run = async (script: string, ...args: string[]) => {
  try {
    const { stdout } = await promisify(execFile)('node', [`scripts/${script}.mjs`, ...args], { env: { ...process.env, FLAIR_SAUVEGARDES: folder, FLAIR_PROJET_EMULATEUR: PROJECT } })
    return stdout
  } catch (error) {
    return (error as { stderr: string }).stderr
  }
}
const copies = () => readdirSync(folder).filter((f) => f.endsWith('.gz')).sort()

const put = (path: string, fields: Record<string, unknown>) => fetch(`${HOST}/v1/${ROOT}/${path}`, { method: 'PATCH', headers, body: JSON.stringify({ fields }) })
const read = async (path: string) => {
  const response = await fetch(`${HOST}/v1/${ROOT}/${path}`, { headers })
  return response.ok ? ((await response.json()) as { fields?: Record<string, unknown> }).fields : undefined
}
const clear = () => fetch(`${HOST}/emulator/v1/${ROOT}`, { method: 'DELETE', headers })

const photo = Buffer.from(Uint8Array.from({ length: 700_000 }, (_, i) => (i * 31) % 256)).toString('base64')
const DATA: Record<string, Record<string, unknown>> = {
  'users/alice': { usage: { mapValue: { fields: { bytes: { integerValue: '700000' } } } } },
  'users/alice/entries/e1': { text: { stringValue: 'Première neige 🐾\nligne 2' }, kg: { doubleValue: 12.5 }, n: { integerValue: '3' } },
  'users/alice/files/photo': { data: { bytesValue: photo } },
  // Un morceau de PDF, un niveau plus bas.
  'users/alice/files/pdf/chunks/0': { data: { bytesValue: photo } },
  'users/bob/entries/e1': { text: { stringValue: 'Chez Bob' } },
  // Hors des comptes, et une collection que le script ne connaît pas.
  'invites/code-1': { expiresAt: { timestampValue: '2027-01-01T10:00:00.123456Z' } },
  'nouvelle/x': { vide: { nullValue: null } },
}

beforeEach(async () => {
  for (const f of readdirSync(folder)) rmSync(join(folder, f))
  await clear()
  for (const [path, fields] of Object.entries(DATA)) await put(path, fields)
  // Plus d'une page de lecture.
  await Promise.all(Array.from({ length: 90 }, (_, i) => put(`users/bob/walks/${i}`, { i: { integerValue: String(i) } })))
})
afterAll(async () => {
  await clear()
  rmSync(folder, { recursive: true })
})

describe('sauvegarde et restauration (T-140)', () => {
  it('remet toute la base à l’identique après une perte totale', async () => {
    expect(await run('sauvegarde', '--emulateur')).toContain('faite et relue : 97 documents')
    expect(statSync(join(folder, copies()[0]!)).mode & 0o777).toBe(0o600)
    await clear()
    expect(await read('users/alice/entries/e1')).toBeUndefined()
    expect(await run('restaurer')).toContain('97 documents remis')
    for (const [path, fields] of Object.entries(DATA)) expect(await read(path), path).toEqual(fields)
    expect(await read('users/bob/walks/89')).toEqual({ i: { integerValue: '89' } })
  })

  it('ne remet que ce qui manque, sauf avec --ecraser', async () => {
    await run('sauvegarde', '--emulateur')
    await put('users/alice/entries/e1', { text: { stringValue: 'Corrigé depuis' } })
    await fetch(`${HOST}/v1/${ROOT}/users/bob/entries/e1`, { method: 'DELETE', headers })
    expect(await run('restaurer')).toContain('1 documents remis, 96 déjà là')
    expect(await read('users/alice/entries/e1')).toEqual({ text: { stringValue: 'Corrigé depuis' } })
    expect(await read('users/bob/entries/e1')).toEqual(DATA['users/bob/entries/e1'])
    await run('restaurer', '--ecraser')
    expect(await read('users/alice/entries/e1')).toEqual(DATA['users/alice/entries/e1'])
  })

  it('remet un seul compte, choisi par son e-mail', async () => {
    const email = `alice-${Date.now()}@billy.test`
    const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/' + PROJECT + '/accounts', { method: 'POST', headers, body: JSON.stringify({ localId: 'alice', email, password: 'mot-de-passe-secret' }) })
    // Le compte peut rester d'un lancement précédent : on lui redonne alors l'e-mail du test.
    if (!response.ok) await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/' + PROJECT + '/accounts:update', { method: 'POST', headers, body: JSON.stringify({ localId: 'alice', email }) })
    await run('sauvegarde', '--emulateur')
    await clear()
    expect(await run('restaurer', '--compte', email)).toContain('4 documents remis')
    expect(await read('users/alice/files/pdf/chunks/0')).toEqual(DATA['users/alice/files/pdf/chunks/0'])
    expect(await read('users/bob/entries/e1')).toBeUndefined()
    expect(await run('restaurer', '--compte', 'inconnu@billy.test')).toContain('Pas de compte')
  })

  it('refuse une copie abîmée sans rien écrire', async () => {
    await run('sauvegarde', '--emulateur')
    const file = join(folder, copies()[0]!)
    writeFileSync(file, readFileSync(file).subarray(0, -200))
    await clear()
    expect(await run('restaurer')).toMatch(/Copie (illisible|incomplète)/)
    expect(await read('users/alice')).toBeUndefined()
  })

  it('la vraie base demande la clé ; les vieilles copies partent, les 2 dernières restent', async () => {
    expect(await run('sauvegarde')).toContain('Il manque la clé')
    const old = new Date(Date.now() - 40 * 86_400_000)
    for (const name of ['flair-2026-01-01-10h00.jsonl.gz', 'flair-2026-01-02-10h00.jsonl.gz', 'notes.txt']) {
      writeFileSync(join(folder, name), 'x')
      utimesSync(join(folder, name), old, old)
    }
    await run('sauvegarde', '--emulateur')
    expect(copies()).toHaveLength(2)
    expect(copies()[0]).toBe('flair-2026-01-02-10h00.jsonl.gz')
    expect(readdirSync(folder)).toContain('notes.txt')
  })
})
