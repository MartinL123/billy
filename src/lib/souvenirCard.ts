import { formatAgeShort } from './age'
import { diffDays, isValidISO, type ISODate } from './dates'

// La carte souvenir (T-143) : ce qui s’écrit sur l’image à partager. Le dessin (canvas) vit dans
// features/journal/souvenirImage.ts.

/** La première phrase d’un souvenir : sa première ligne, jusqu’au premier point suivi d’une espace. */
export function firstSentence(text: string): string {
  const line = text.trim().split('\n')[0]!.trim()
  return /^.*?[.!?…]+(?=\s+\p{Lu})/u.exec(line)?.[0] ?? line
}

/**
 * Ce souvenir peut-il devenir une carte ? Il faut une photo ou une phrase. Pas une balade : son nom est souvent celui
 * d’un lieu.
 */
export const canShareEntry = (entry: { text: string; photos: unknown[]; route?: unknown }): boolean => !entry.route && (entry.photos.length > 0 || Boolean(entry.text.trim()))

/** « Billy, 7 mois » : l’âge du chien le jour du souvenir ; son nom seul si l’on ne connaît pas sa naissance. */
export function cardTitle(name: string, birth: ISODate | undefined, date: ISODate): string {
  const dog = name.trim()
  const age = birth && isValidISO(birth) && diffDays(birth, date) > 0 ? formatAgeShort(birth, date) : ''
  return [dog, age].filter(Boolean).join(', ')
}

/**
 * Coupe un texte en lignes qui tiennent dans `width` ; au-delà de `max` lignes, la dernière finit par « … ». `measure`
 * donne la largeur d’un texte (celle du canvas).
 */
export function wrapLines(text: string, width: number, max: number, measure: (text: string) => number): string[] {
  // Seulement les espaces ordinaires : une espace insécable garde « ? » avec son mot.
  const words = text.split(/[ \t\n]+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (!line || measure(next) <= width) line = next
    else {
      lines.push(line)
      line = word
    }
  }
  if (line) lines.push(line)
  const fits = lines.slice(0, max)
  const last = fits.length - 1
  if (last >= 0 && (lines.length > max || measure(fits[last]!) > width)) {
    let cut = fits[last]!
    while (cut.length > 1 && measure(`${cut}…`) > width) cut = cut.slice(0, -1)
    fits[last] = `${cut.replace(/[\s.,;:]+$/u, '')}…`
  }
  // Un mot plus large que la carte, au milieu : coupé lui aussi, jamais débordant.
  return fits.map((l) => {
    let cut = l
    while (cut.length > 1 && measure(cut) > width) cut = cut.slice(0, -1)
    return cut
  })
}
