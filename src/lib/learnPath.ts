import { MAX_LEVEL } from '../content/training'
import type { ProgressItem } from './billyPage'
import type { ProgressMap } from './bossProgress'

// « Le chemin de Billy » (onglet Apprendre) : une piste par compétence en cours, cinq étapes, de bas en haut.

/** De part et d’autre du milieu de la colonne, en % de sa largeur : la piste serpente. */
const SWAY = [0, 11, -10, 10, 0]

export type StepState = 'acquise' | 'ici' | 'ensuite' | 'but'

export interface PathStep {
  /** Position en % de la colonne ; 0 en haut. */
  x: number
  y: number
  state: StepState
  /** Le trait qui part de cette étape vers la suivante, plein quand elle est acquise. */
  line?: { d: string; done: boolean }
}

/** Les cinq étapes d’une compétence dont `level` sont acquises ; `flip` : la piste serpente de l’autre côté. */
export function pathSteps(level: number, flip = false): PathStep[] {
  // Tout est acquis : le chien est arrivé, sur la dernière étape.
  const here = Math.min(level, MAX_LEVEL - 1)
  const at = SWAY.map((sway, i) => ({ x: 50 + (flip ? -sway : sway), y: 100 - i * 25 }))
  return at.map(({ x, y }, i) => {
    const next = at[i + 1]
    return {
      x,
      y,
      state: i === here ? 'ici' : i < level ? 'acquise' : i === MAX_LEVEL - 1 ? 'but' : 'ensuite',
      ...(next ? { line: { d: `M${x} ${y}C${x} ${y - 12} ${next.x} ${next.y + 12} ${next.x} ${next.y}`, done: i < level } } : {}),
    }
  })
}

/** Toutes les étapes acquises, compétences en cours ou non. */
export const acquiredSteps = (progress: ProgressMap): number => Object.values(progress).reduce((sum, p) => sum + (p?.level ?? 0), 0)

/** Le jour de la dernière étape acquise dans l’app, si elle est connue. */
export const lastStepDate = (feed: Pick<ProgressItem, 'kind' | 'date'>[]): string | undefined => feed.filter((i) => i.kind === 'etape').map((i) => i.date).sort().at(-1)
