export type Section = 'aujourdhui' | 'apprendre' | 'journal' | 'sante' | 'profil'

/** Les écrans sans menu, même sur grand écran (T-131) : on y fait une seule chose, du début à la fin. */
const FULL = ['/mission', '/questionnaire', '/bienvenue', '/ouverture', '/invitation', '/balade-en-cours', '/balade']

const SECTIONS: [Section, string[]][] = [
  ['apprendre', ['/apprendre', '/competence', '/en-cours', '/billy', '/exercice']],
  ['journal', ['/journal', '/noter', '/sortie', '/souvenir', '/territoire', '/boucle']],
  ['sante', ['/sante', '/evenement', '/document']],
  ['profil', ['/profil', '/confidentialite', '/installer', '/mesure']],
]

const under = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`)

/** Cet écran garde-t-il le menu de gauche, à partir de l’iPad ? */
export const hasRail = (pathname: string): boolean => !FULL.some((base) => under(pathname, base))

/** L’entrée du menu allumée : un écran de détail garde allumé l’onglet d’où il vient. */
export const sectionOf = (pathname: string): Section => SECTIONS.find(([, bases]) => bases.some((base) => under(pathname, base)))?.[0] ?? 'aujourdhui'
