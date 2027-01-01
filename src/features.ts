/**
 * T-136 : la carte, le GPS, le suivi en direct et les balades repérées seules ne font pas partie de la première
 * version. Leur code, leurs écrans et toutes les données restent ; rien n’y mène tant que ce réglage est éteint.
 * Pour les retrouver : construire avec `VITE_CARTE=1` (c’est ce que font leurs tests de bout en bout).
 */
export const WALK_MAP: boolean = import.meta.env.VITE_CARTE === '1'

/**
 * T-139 : le test privé. Allumé (`VITE_TEST_PRIVE=1`), chaque testeur est invité une fois à partager ses semaines
 * actives. À n’allumer qu’après avoir publié firestore.rules (docs/setup/qui-revient.md).
 */
export const PRIVATE_TEST: boolean = import.meta.env.VITE_TEST_PRIVE === '1'

/**
 * T-159 : la démo sans compte (`npm run demo:build`, docs/setup/demo.md). Oslo vit dans la mémoire de la page, sans
 * Firebase : ce qui touche au compte, au téléphone ou à la position est retiré. Jamais allumée dans l’app elle-même.
 */
export const DEMO: boolean = import.meta.env.VITE_DEMO === '1'
