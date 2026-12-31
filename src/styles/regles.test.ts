import { describe, expect, it } from 'vitest'

// Les règles de docs/code.md : une valeur s'écrit une seule fois, dans src/styles/tokens.css, puis s'appelle par son nom.
const files = Object.entries(import.meta.glob<string>('../**/*.tsx', { query: '?raw', import: 'default', eager: true })).map(([path, code]) => ({ path: path.replace('../', 'src/'), code }))

/** Écrans cachés dans la version 1 (carte, GPS, meute, boutique) : à ranger seulement s'ils reviennent. */
const HIDDEN = /features\/(balades|trajets|meute|live|shop|autowalk|detected)\//

function find(pattern: RegExp, allowed: string[] = []) {
  return files
    .filter(({ path }) => !HIDDEN.test(path))
    .flatMap(({ path, code }) => [...code.matchAll(pattern)].map((m) => `${path} : ${m[0]}`))
    .filter((found) => !allowed.some((value) => found.endsWith(value)))
}

describe('styles : rien en dur dans un écran', () => {
  it('lit bien les écrans', () => expect(files.length).toBeGreaterThan(100))

  it('une taille de texte passe par text-size-…', () => {
    // Les grands chiffres d'Apprendre, le nom sur l'ouverture et sur la connexion : une seule fois chacun.
    expect(find(/text-\[[\d.]+(rem|px)\]/g, ['4.2353rem]', '4.9412rem]', '5.4rem]', '2.7059rem]', '1.6471rem]', '1.4118rem]'])).toEqual([])
  })

  it('un interligne suit la taille du texte', () => {
    // En pixels (leading-7, leading-[28px]), les lignes se chevauchent quand le texte est agrandi (R-056).
    expect(find(/leading-(\d+|\[[\d.]+px\])(?![\d.])/g)).toEqual([])
  })

  it('une couleur passe par son nom', () => {
    // Le fond noir de la visionneuse de photos et le rond de l'ouverture.
    expect(find(/(text|bg|border|fill|stroke)-\[#[0-9a-f]{3,8}\]/gi, ['[#0F1413]', '[#F6D9C2]'])).toEqual([])
  })

  it('la zone sûre de l’iPhone passe par pt-safe-…, pb-safe-…', () => {
    expect(find(/(pt|pb|top|bottom)-\[calc\(env\(safe-area-inset-(top|bottom)\)\+\d+px\)\]/g)).toEqual([])
  })

  it('un écran de détail passe par Screen, un formulaire par FormScreen ou FormBar', () => {
    // Le profil a sa propre barre, seulement sur téléphone.
    expect(find(/className="screen-bar/g).filter((f) => !/components\/(Screen|Form)\.tsx|profile\/Profile\.tsx/.test(f))).toEqual([])
  })
})
