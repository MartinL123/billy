import { describe, expect, it, vi } from 'vitest'
import { isSessionCheck, withSessionTimeout } from './slowNetwork'

const LOOKUP = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=x'
const SIGN_IN = 'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=x'

describe('réseau qui ne répond pas au démarrage (T-142)', () => {
  it('ne vise que la vérification de la session, jamais une connexion', () => {
    expect(isSessionCheck(LOOKUP)).toBe(true)
    expect(isSessionCheck('https://securetoken.googleapis.com/v1/token?key=x')).toBe(true)
    expect(isSessionCheck(SIGN_IN)).toBe(false)
    expect(isSessionCheck('https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/channel')).toBe(false)
  })

  it('abandonne la vérification au bout du délai, et laisse les autres appels attendre', async () => {
    vi.useFakeTimers()
    const never = (() => new Promise<Response>(() => undefined)) as typeof fetch
    const quick = withSessionTimeout(never, 2500)
    const check = expect(quick(LOOKUP)).rejects.toThrow('trop longue')
    let settled = false
    void quick(SIGN_IN).finally(() => (settled = true))
    await vi.advanceTimersByTimeAsync(2500)
    await check
    await vi.advanceTimersByTimeAsync(60_000)
    expect(settled).toBe(false)
    vi.useRealTimers()
  })

  it('rend la réponse du serveur quand elle arrive à temps', async () => {
    const response = new Response('{}')
    expect(await withSessionTimeout((async () => response) as typeof fetch)(LOOKUP)).toBe(response)
  })
})
