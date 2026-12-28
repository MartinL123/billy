export interface Meal {
  label: string
  /** « HH:MM » */
  time: string
}

export interface Feeding {
  gramsPerDay: number
  meals: Meal[]
}

/** Portion par repas, arrondie au gramme. */
export function portion(feeding: Feeding): number | undefined {
  if (!feeding.meals.length || !feeding.gramsPerDay) return undefined
  return Math.round(feeding.gramsPerDay / feeding.meals.length)
}

/** Index du prochain repas de la journée ; `undefined` après le dernier. */
export function nextMealIndex(meals: Meal[], now: string): number | undefined {
  const index = meals.findIndex((meal) => meal.time > now)
  return index === -1 ? undefined : index
}

const MEAL_LABELS = ['Matin', 'Midi', 'Après-midi', 'Soir']

/** Le nom d’un repas d’après son heure. */
export const mealLabel = (time: string): string => MEAL_LABELS[time < '11:00' ? 0 : time < '13:30' ? 1 : time < '18:00' ? 2 : 3]!

export const sortMeals = (meals: Meal[]): Meal[] => [...meals].sort((a, b) => a.time.localeCompare(b.time))

/** Les repas dont l’heure est choisie, dans l’ordre de la journée. */
export const validMeals = (meals: Meal[]): Meal[] => sortMeals(meals.filter((m) => /^\d{2}:\d{2}$/.test(m.time)))

/** T-111 : 1, 2, 3 ou 4 repas par jour (1 est possible). */
export const MEAL_COUNTS = [1, 2, 3, 4] as const

/** Les heures proposées pour `count` repas, réparties sur la journée. */
const DEFAULT_TIMES: Record<number, string[]> = {
  1: ['08:00'],
  2: ['08:00', '19:00'],
  3: ['08:00', '12:30', '19:00'],
  4: ['07:30', '12:00', '16:00', '19:30'],
}

/**
 * Passer à `count` repas : les heures déjà choisies restent (de trois à deux : le premier et le dernier de la journée),
 * les repas en plus prennent les heures proposées encore libres. `label` donne le nom d’un repas d’après son heure (« Matin »…).
 */
export function resizeMeals(meals: Meal[], count: number, label: (time: string) => string): Meal[] {
  const n = Math.min(4, Math.max(1, Math.round(count)))
  const sorted = sortMeals(meals)
  const kept = sorted.length <= n ? sorted : Array.from({ length: n }, (_, i) => sorted[n === 1 ? 0 : Math.round((i * (sorted.length - 1)) / (n - 1))]!)
  // Les heures proposées les plus éloignées des repas déjà là d’abord (pas deux repas à 30 min d’écart).
  const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
  const gap = (t: string) => Math.min(Infinity, ...kept.map((m) => Math.abs(min(m.time) - min(t))))
  const free = (DEFAULT_TIMES[n] ?? []).filter((t) => !kept.some((m) => m.time === t)).sort((a, b) => gap(b) - gap(a))
  const added = free.slice(0, n - kept.length).map((time) => ({ time, label: label(time) }))
  return sortMeals([...kept, ...added])
}

/** « 117 g par repas » : la ration du jour divisée par le nombre de repas, arrondie au gramme. */
export function mealPortion(gramsPerDay: number, count: number): number | undefined {
  if (!(gramsPerDay > 0) || !(count > 0)) return undefined
  return Math.round(gramsPerDay / count)
}

/** « 280 g par jour · 140 g par repas », ou « 2 repas par jour » sans ration connue. */
export function mealsNote(feeding: Feeding): string {
  const grams = portion(feeding)
  if (!feeding.gramsPerDay) return `${feeding.meals.length} repas par jour`
  return `${feeding.gramsPerDay}\u00a0g par jour${grams ? ` · ${grams}\u00a0g par repas` : ''}`
}
