/**
 * T-136 : la carte, le GPS, le suivi en direct et les balades repérées seules ne font pas partie de la première
 * version. Leur code, leurs écrans et toutes les données restent ; rien n’y mène tant que ce réglage est éteint.
 * Pour les retrouver : construire avec `VITE_CARTE=1` (c’est ce que font leurs tests de bout en bout).
 */
export const WALK_MAP: boolean = import.meta.env.VITE_CARTE === '1'
