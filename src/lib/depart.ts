// Le départ (T-136) : trois questions, puis la première mission.

export type StartChoice = 'rappel' | 'laisse' | 'calme' | 'ville' | 'conseil'

/** « Par quoi commencer avec Billy ? » : ce que vit le maître, dans ses mots. */
export const START_CHOICES: { value: StartChoice; label: string }[] = [
  { value: 'rappel', label: 'Il ne revient pas quand je l’appelle' },
  { value: 'laisse', label: 'Il tire sur la laisse' },
  { value: 'calme', label: 'Il a du mal à se poser' },
  { value: 'ville', label: 'La ville lui fait peur' },
  { value: 'conseil', label: 'Je ne sais pas, conseillez-moi' },
]

const SKILLS_OF: Record<Exclude<StartChoice, 'conseil'>, string[]> = {
  // Le rappel commence par le prénom : il vous regarde quand il l’entend.
  rappel: ['lien', 'rappel', 'calme'],
  laisse: ['laisse', 'lien', 'calme'],
  calme: ['calme', 'lien', 'laisse'],
  ville: ['ville', 'lien', 'calme'],
}

/**
 * Les trois compétences en cours qui en découlent, la première étant celle de la première mission. « Je ne sais pas » :
 * rien n’est choisi, Flair garde son ordre conseillé.
 */
export function startSkills(choice: StartChoice, senior = false): string[] | undefined {
  if (choice === 'conseil') return undefined
  // Un chien âgé connaît son nom depuis longtemps : il commence par le rappel lui-même (T-162).
  return choice === 'rappel' && senior ? ['rappel', 'lien', 'calme'] : SKILLS_OF[choice]
}

/** Pourquoi la première mission répond à ce qu’il a choisi, quand le lien ne va pas de soi. */
export const startReason = (choice: string | undefined, skillId: string | undefined): string | undefined => (choice === 'rappel' && skillId === 'lien' ? 'C’est la base du rappel\u00a0: il vous regarde quand il entend son nom.' : undefined)
