import type { Recurrence } from './recurrence'

export type LastCareType = 'vaccin' | 'vermifuge' | 'antiparasitaire'

interface LastCare {
  /** Le nom du soin dans Santé. */
  title: string
  /** Le nom court, dans une liste ou un champ. */
  label: string
  question: string
  /** Ce que Flair en fait : un repère, jamais une prescription. */
  next: string
  recurrence: Recurrence
}

/** Les trois soins dont on demande la dernière date, au départ (T-136) et dans Santé quand elle est vide. */
export const LAST_CARES: Record<LastCareType, LastCare> = {
  vaccin: { title: 'Vaccin', label: 'Vaccin', question: 'Quand a eu lieu son dernier vaccin\u00a0?', next: 'Le rappel\u00a0: dans un an', recurrence: 'yearly' },
  vermifuge: { title: 'Vermifuge', label: 'Vermifuge', question: 'Quand a-t-il eu son dernier vermifuge\u00a0?', next: 'Le suivant\u00a0: dans 3\u00a0mois', recurrence: 'quarterly' },
  antiparasitaire: { title: 'Antiparasitaire puces et tiques', label: 'Antiparasitaire', question: 'Quand a-t-il eu son dernier antiparasitaire\u00a0?', next: 'Puces et tiques', recurrence: 'monthly' },
}
