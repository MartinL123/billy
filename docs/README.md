# Documentation de Billy Flair

**Commencer ici.** La vue d'ensemble du projet est dans [La Bible de Billy Flair](https://claude.ai/artifact/PLNGEztheeQcwJ2ckZTdaZ)
(document privé de Martin) : produit, écrans, conseils, technique, test privé, décisions, points à compléter.
Pour coder, lire dans cet ordre : `design/contexte-flair.md`, puis `../CLAUDE.md`, puis la spec du sujet.

**En cas de désaccord entre deux documents, la décision la plus récente de Martin l'emporte.**

## Quel document pour quoi

| Sujet | Document |
| --- | --- |
| Le produit, les personas, les règles, les décisions | `design/contexte-flair.md` |
| L'image des écrans | [Billy Flair — toutes les maquettes](https://claude.ai/artifact/3Tg6sSoK86qXZCyisRjN1X), qui remplace `maquettes/` |
| Couleurs, tailles, composants, écriture | `style-guide.html`, section `#piste` d'abord |
| Comment le code est rangé, ajouter un écran ou un composant | `code.md` |
| Ce qu'il y a dans la première version publique | `specs/version-publique.md` |
| Les 10 compétences et leurs étapes | `specs/arbre-competences.md` |
| Les questions sur le chien | `specs/questionnaire-depart.md` |
| Santé, calendrier, souvenirs, documents | `specs/spec-v1.md` |
| Logique des séances et des paliers | `specs/spec-v2-dressage.md` (l'interface décrite n'existe plus) |
| Combien de comptes avec l'offre gratuite | `specs/capacite.md` |
| Sources des conseils, fiche pour la vétérinaire et l'éducateur | `profondeur/04-fiche-contenu.md` |
| Ce que Billy Flair mesure | `profondeur/05-mesure.md` |
| Tester avec 5 personnes | `profondeur/06-test-utilisateurs.md` |
| Audits et méthode | `audits/README.md` |
| Marché et étude d'octobre | `recherche/etude-ux-business-plan.md` ; les concurrents à jour sont dans le [plan marketing](https://claude.ai/artifact/Az3vEVGeTsyyu4CJCYL2CQ) |

## Faire quelque chose

| Je veux | Guide |
| --- | --- |
| Créer un compte de testeur, ou fermer les inscriptions | `setup/test-prive.md` |
| Mentions légales et conditions (brouillon, T-148) | `setup/textes-legaux.md` |
| Voir quels testeurs reviennent (éteint, T-139) | `setup/qui-revient.md` |
| Filmer l'app avec Oslo | `setup/demo.md` |
| Revenir à la version d'avant | `setup/revenir-en-arriere.md` |
| Installer Firebase | `setup/setup-firebase.md` |

## Gardé, mais plus d'actualité

Ces documents expliquent d'anciens choix. Ne pas s'en servir pour décider d'un nouvel écran.

- `specs/spec-v3-simplification.md`, `specs/spec-v4-simplification.md` : les refontes d'octobre.
- `specs/spec-v6-balades-komoot.md`, `specs/spec-v6-1-retours.md`, `specs/trajets.md`, `specs/carte-a-decouvrir.md` :
  la carte et le GPS, cachés dans la version 1 (`VITE_CARTE=1` les remontre).
- `specs/communaute.md` : la meute, fermée aux nouveaux comptes.
- `ios.md` : l'app iPhone, abandonnée le 28 décembre 2026.
- `profondeur/01`, `02` et `03` : centrés sur la balade enregistrée au GPS.
- `maquettes/`, `flair-plan.html`, `archives/`, et les fichiers `prompt-*`.
