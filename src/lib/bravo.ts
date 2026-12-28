import type { Feeling } from './moment'

/**
 * La phrase de fin de mission (T-136) : ce qu’il reste avant l’étape suivante, en comptant aujourd’hui. Une étape est
 * acquise après trois jours réussis ; un jour difficile n’enlève rien.
 */
export function bravoLine(goal: { done: number; needed: number; target?: number } | undefined, feeling: Feeling | undefined, name: string): string {
  if (feeling === 'difficile') return 'Les jours difficiles comptent aussi. On reprend tranquillement la prochaine fois.'
  if (!goal?.target) return 'Trois minutes par jour, c’est comme ça qu’il apprend.'
  const left = goal.needed - goal.done - 1
  if (left <= 0) return `C’est acquis\u00a0: ${name} passe à l’étape suivante.`
  return left === 1 ? `Encore une fois comme ça, et ${name} passe à l’étape suivante.` : `Encore ${left === 2 ? 'deux' : left} fois comme ça, et ${name} passe à l’étape suivante.`
}
