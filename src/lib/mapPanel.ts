import type { Route } from './route'
import type { Snap } from './sheetSnap'
import { tellQueue } from './walkTell'

// R-094 « Une seule carte » : l’onglet Balades n’a qu’une carte ; son panneau montre le journal, la fiche d’une balade
// ou sa relecture (R-096). Ce que dit l’adresse, en fonctions pures (testées).

export type PanelMode = { kind: 'journal' } | { kind: 'sheet'; id: string } | { kind: 'replay'; id: string } | { kind: 'outing'; id: string } | { kind: 'idea'; id: string }

/** Ce que montre vraiment le panneau (une balade introuvable ou sans tracé : le journal). */
export type PanelKind = 'journal' | 'sheet' | 'replay' | 'outing' | 'idea'

/**
 * R-103 : réduit, le panneau descend aussi bas dans tous ses modes que dans le journal : seul son haut reste collé à la
 * barre d’onglets (la poignée, le début du contenu, coupé à mi-hauteur du titre du journal), la carte prend l’écran.
 * Sauf la relecture, qui garde réduite toutes ses commandes (R-096).
 */
export const lowAsJournal = (kind: PanelKind) => kind !== 'replay'

/**
 * Le mode du panneau lu dans l’adresse : `?balade=<id>` la fiche, `&revoir=1` sa relecture, `?sortie=<date:créneau>`
 * une sortie notée sans trajet (R-095), `?idee=<id>` une balade passée proposée comme idée (T-118) ; sinon le journal.
 */
export function panelMode(params: URLSearchParams): PanelMode {
  const outing = params.get('sortie')
  if (outing) return { kind: 'outing', id: outing }
  const idea = params.get('idee')
  if (idea) return { kind: 'idea', id: idea }
  const id = params.get('balade')
  if (!id) return { kind: 'journal' }
  return params.get('revoir') === '1' ? { kind: 'replay', id } : { kind: 'sheet', id }
}

/**
 * L’adresse de la carte ouverte sur une balade : sa fiche (au cran du milieu par défaut, sur son résumé ; R-102) ou sa
 * relecture. Le filtre du journal est gardé pour le retour.
 */
export function walkOnMap(id: string, { snap, replay = false, filter }: { snap?: Snap; replay?: boolean; filter?: string } = {}): string {
  const q = new URLSearchParams({ balade: id })
  if (replay) q.set('revoir', '1')
  else if (snap && snap !== 'half') q.set('cran', snap)
  if (filter && filter !== 'toutes') q.set('filtre', filter)
  return `/territoire?${q.toString()}`
}

/** R-095 : la petite fiche d’une sortie notée sans trajet, dans le panneau de la carte. */
export function outingOnMap(id: string, { filter }: { filter?: string } = {}): string {
  const q = new URLSearchParams({ sortie: id })
  if (filter && filter !== 'toutes') q.set('filtre', filter)
  return `/territoire?${q.toString()}`
}

/** T-118 : une idée de balade de l’Accueil (une balade passée) sur la carte, dans sa couleur d’idée. */
export const ideaOnMap = (id: string) => `/territoire?${new URLSearchParams({ idee: id }).toString()}`

/** Le journal de la carte, avec son filtre. */
/**
 * R-110 : un seul journal, celui de la carte. Une pastille (« balades », « souvenirs »…) et un filtre de lieu ; le
 * panneau s’ouvre au cran du milieu (sans « cran » dans l’adresse).
 */
export function journalPath(pill?: string, filter?: string | null): string {
  const q = new URLSearchParams()
  if (pill && pill !== 'tout') q.set('voir', pill)
  if (filter && filter !== 'toutes') q.set('filtre', filter)
  const s = q.toString()
  return s ? `/territoire?${s}` : '/territoire'
}

export function journalOnMap(filter?: string): string {
  return filter && filter !== 'toutes' ? `/territoire?filtre=${encodeURIComponent(filter)}` : '/territoire'
}

/**
 * Où mène « Raconter » : les arrêts et repères qui attendent ; tout est raconté : tous les arrêts, depuis le premier
 * (pour changer un récit) ; sans arrêt : la modification de la balade (un mot, une photo).
 */
export function tellHref(id: string, route: Pick<Route, 'stops' | 'moments' | 'track'>): string {
  if (tellQueue(route).length) return `/souvenir/${id}/raconter`
  if (route.stops?.length) return `/souvenir/${id}/raconter?arret=1`
  return `/souvenir/${id}/modifier`
}

/** T-136 : sans la carte, où mène une adresse `/territoire?…` : la balade, la sortie, ou le Journal et son filtre. */
export function withoutMap(params: URLSearchParams): string {
  const mode = panelMode(params)
  if (mode.kind === 'outing') return `/sortie/${encodeURIComponent(mode.id)}`
  if (mode.kind !== 'journal') return `/souvenir/${encodeURIComponent(mode.id)}`
  const pill = params.get('voir')
  return pill ? `/journal?voir=${encodeURIComponent(pill)}` : '/journal'
}
