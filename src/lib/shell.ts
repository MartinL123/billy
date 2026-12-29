export type Section = 'aujourdhui' | 'apprendre' | 'journal' | 'sante' | 'profil'

/** Les écrans sans menu, même sur grand écran (T-131) : on y fait une seule chose, du début à la fin. */
const FULL = ['/mission', '/questionnaire', '/bienvenue', '/ouverture', '/invitation', '/balade-en-cours', '/balade']

const SECTIONS: [Section, string[]][] = [
  ['apprendre', ['/apprendre', '/competence', '/en-cours', '/billy', '/exercice', '/jeux']],
  ['journal', ['/journal', '/noter', '/sortie', '/souvenir', '/territoire', '/boucle']],
  ['sante', ['/sante', '/evenement', '/document']],
  ['profil', ['/profil', '/confidentialite', '/installer', '/mesure']],
]

const under = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`)

/** Cet écran garde-t-il le menu de gauche, à partir de l’iPad ? */
export const hasRail = (pathname: string): boolean => !FULL.some((base) => under(pathname, base))

/** L’entrée du menu allumée : un écran de détail garde allumé l’onglet d’où il vient. */
export const sectionOf = (pathname: string): Section => SECTIONS.find(([, bases]) => bases.some((base) => under(pathname, base)))?.[0] ?? 'aujourdhui'

/** Les couleurs de « La piste » : un terrain par onglet (T-131). */
export type Monde = 'menthe' | 'miel' | 'ciel' | 'peche'

const MONDES: Record<Section, Monde> = { aujourdhui: 'menthe', apprendre: 'miel', journal: 'ciel', sante: 'peche', profil: 'menthe' }

/** Le terrain d’un écran : celui de son onglet ; la mission est en ciel, le départ en menthe. */
export const mondeOfPath = (pathname: string): Monde => (under(pathname, '/mission') ? 'ciel' : MONDES[sectionOf(pathname)])
export const mondeOfSection = (section: Section): Monde => MONDES[section]
