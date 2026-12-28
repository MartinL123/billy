import { isWriteRoute } from './visitor'

/**
 * T-142 : quand une nouvelle version est prête, l’app se recharge seule, mais jamais pendant une saisie : le texte et les
 * photos en cours seraient perdus. `path` : l’écran ouvert ; `busy` : une feuille est ouverte ou un champ est actif.
 */
export const canReloadNow = (path: string, busy: boolean) => !busy && !isWriteRoute(path)

/** L’écran ouvert, d’après l’adresse (« #/noter?depuis=quete » : « /noter »). */
export const pathOfHash = (hash: string) => hash.replace(/^#/, '').split('?')[0] || '/'
