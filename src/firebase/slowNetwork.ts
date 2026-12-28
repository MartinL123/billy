// T-142 : au démarrage, Firebase Auth revérifie la session sur le serveur avant de dire qui est connecté, et Firestore
// l’attend. Sur un réseau qui ne répond pas (métro, wifi d’hôtel), l’app restait sur le logo plus de 30 secondes alors
// que tout est déjà sur l’appareil. On coupe donc cette vérification au bout de 2,5 s : Firebase garde la session
// enregistrée (il ne la ferme que si le serveur la refuse) et la revérifie plus tard.

export const SESSION_CHECK_MS = 2500

/** Les deux appels de la vérification du démarrage : renouveler le jeton, relire le compte. Jamais une connexion. */
export const isSessionCheck = (url: string) => /securetoken\.googleapis\.com\/v1\/token|identitytoolkit\.googleapis\.com\/v1\/accounts:lookup/.test(url)

type Fetch = typeof globalThis.fetch

/** `fetch`, avec un délai court pour la vérification de la session seulement. */
export function withSessionTimeout(fetch: Fetch, ms: number = SESSION_CHECK_MS): Fetch {
  return (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (!isSessionCheck(url)) return fetch(input, init)
    let timer: ReturnType<typeof setTimeout> | undefined
    const late = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new TypeError('Vérification de la session trop longue')), ms)
    })
    return Promise.race([fetch(input, init), late]).finally(() => clearTimeout(timer))
  }
}

/** À poser avant de créer Auth. La fonction rendue remet `fetch` comme avant, une fois la session connue. */
export function speedUpSessionCheck(): () => void {
  const original = globalThis.fetch
  const quick = withSessionTimeout(original.bind(globalThis))
  globalThis.fetch = quick
  return () => {
    if (globalThis.fetch === quick) globalThis.fetch = original
  }
}
