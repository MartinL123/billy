# La démo sans compte (T-159)

Oslo, un chien inventé, dans un site à part que n'importe qui peut essayer sans créer de compte. Tout vit dans la page :
aucun Firebase, aucune requête vers un autre site (le navigateur les refuse), rien d'écrit sur l'appareil. Recharger remet
tout à zéro. Elle ne compte donc pas dans les limites de l'offre gratuite de Firebase.

- `npm run demo:dev` : l'essayer sur l'ordinateur, http://localhost:5174/.
- `npm run demo:build` : le site, dans `dist-demo/`, à poser dans n'importe quel dossier d'un hébergeur.
- Le code est dans `src/demo/` : `firestore.ts` et `auth.ts` prennent la place de Firebase dans ce build seulement
  (`vite.config.ts`) ; `oslo.ts` est la vie d'Oslo ; `pictures.tsx` dessine ses « photos ». L'app en ligne n'en contient rien.
- Une nouvelle fonction de Firebase utilisée dans l'app doit être ajoutée à `src/demo/firestore.ts`, sinon ce build échoue.
- Parcours vérifié par `e2e/demo.spec.ts`.

**Pas publique.** Avant : le code en privé (T-127), le nom vérifié (T-148), la relecture et l'accord de Martin. Ce jour-là :
retirer `noindex` et corriger l'adresse de l'aperçu (`og:url`, `og:image`) dans `vite.config.ts`. Ne pas la poser sous
`/billy/` : le service worker de l'app y répondrait à sa place.

# Filmer l'app avec Oslo (T-129)

Un compte de démonstration avec un chien inventé, Oslo, 5 mois, et 6 semaines de vie : 18 balades avec tracé, les
sorties notées, la santé, les séances, les étapes gagnées, quelques souvenirs. Tout vit dans les émulateurs, sur
l'ordinateur : aucune vraie donnée, rien n'est envoyé en ligne. Les dates suivent le jour où on le lance.

1. Terminal 1 : `npm run emulators` (demande Java 21 ou plus), à laisser ouvert.
2. Terminal 2 : `npm run demo` remplit le compte. Le relancer remet tout à zéro.
3. Terminal 2 encore : `npm run dev:emu`, puis ouvrir http://localhost:5173/billy/ dans Chrome.
4. « J'ai déjà un compte », puis `demo@flair.test` et `oslo-demo`.
5. Dans Chrome : Affichage › Options pour les développeurs › Outils de développement, icône téléphone, iPhone 390 × 844.
   Filmer avec Cmd + Maj + 5.

À faire à la main avant de filmer : ajouter une photo de chien au profil et deux ou trois souvenirs avec photo.
Les balades sont des boucles dessinées dans un grand bois public de Paris, pas de vrais chemins : filmer la carte d'un
peu loin. Le fond de carte et la météo viennent d'internet.
