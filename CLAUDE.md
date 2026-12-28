# Billy — app de suivi pour mon chien

PWA mobile-first pour suivre Billy, croisé épagneul-labrador né le 13/05/2026 :
calendrier santé, journal photos, documents, puis programme d'entraînement.
Produit conçu pour des inconnus (personas Martin, Josiane, Léo, les Moreau ; voir `docs/design/contexte-flair.md`),
sur **iPhone**, app installée sur l'écran d'accueil ; les comptes restent pour l'instant limités et créés par moi.

**Suivi des tickets : le kanban Notion « My professional life », filtre Projet = Billy** (https://app.notion.com/p/Kanban-3a5fb2fe22de80148c4fc02c248000af). À lire en premier, à tenir à jour.
Titre d'un ticket : `R-xxx · …` (remarque d'audit, garde son numéro) ou `T-xxx · …` (autre tâche). Propriétés : Status, Responsable (Martin / Claude), Priorité, Projet = Billy. Chaque ticket a une icône emoji liée à son sujet (🌫️ brouillard, 💉 vaccin, 📱 iOS…).
Colonnes : Backlog = idée · Conception = décision de Martin · À faire · En cours · Révision du code = codé, à recetter · Done = recetté et validé.
Déplacer un ticket quand c'est évident (commit poussé → Révision du code ; recette OK → Done ; recette KO → À faire avec « KO » dans la page ; nouvelle remarque d'audit → nouveau ticket en À faire) et ajouter une ligne datée dans « Historique » (et « Recettes » pour une recette) de la page.
Ne jamais passer en Done ce qui doit être vérifié sur l'iPhone de Martin. Les déplacements de Martin font foi.

## Deux cibles : web et iOS

- **Web** (PWA, GitHub Pages) : `npm run build`, base `/billy/`, service worker.
- **iOS** (Capacitor, `ios/`) : l'app charge le site en ligne (`server.url` dans `capacitor.config.ts`) : **elle est
  toujours exactement la même que la version navigateur**, mise à jour par le même déploiement. Xcode seulement pour la
  relance hebdomadaire (compte Apple gratuit) ou un changement natif. Voir `docs/ios.md`.
- Même code (une seule branche, `main`), même compte, même base Firebase.
- **Règle : tout code natif est protégé par `isNative()` (`src/native.ts`, `Capacitor.isNativePlatform()`).**
  En natif : pas de push web, Firebase Auth en `initializeAuth` + IndexedDB, pas d'invitation à installer l'app.
  Le service worker reste actif (hors ligne), sauf pour le paquet de secours embarqué (`capacitor://`).

## Version 1 (T-136)

Quatre onglets : **Aujourd'hui, Apprendre, Journal, Santé** ; le profil s'ouvre par la photo du chien.
La mission du jour reste toujours en haut d'Aujourd'hui. Les maquettes validées (« Flair — toutes les maquettes ») font foi.
Carte, GPS, suivi en direct et boutique sont **cachés, pas supprimés** : `WALK_MAP` dans `src/features.ts`
(`VITE_CARTE=1` au build les remontre). Ne jamais effacer les balades ni leurs tracés déjà enregistrés.
Le style est « La piste » (`docs/style-guide.html#piste`) : un terrain de couleur par onglet, posé par `data-terrain` dans `Shell` ;
un écran commence par `Terrain` et `BigTitle` (`src/components/Terrain.tsx`). Revenir à la version d’avant : `docs/setup/revenir-en-arriere.md`.
Couleurs, tailles et largeurs passent par les tokens de `src/index.css`, jamais en dur dans un écran.

**iPhone, iPad, ordinateur : un seul code.** Moins de 768 px : une colonne et la barre du bas. À partir de 768 px (`md`) :
menu à gauche de 92 px, fenêtres centrées. À partir de 1100 px (`land`) : le souvenir s'ouvre à droite de la liste du Journal.
À partir de 1280 px (`xl`) : menu de 232 px avec les noms. Un écran met ses deux colonnes avec `cols` / `col` (sans effet sur
téléphone), ses marges avec `px-page`, son action avec `dock` ; le menu vient de `Shell` (`src/components/TabBar.tsx`).

Lire avant toute nouvelle fonctionnalité (l'index complet est dans `docs/README.md`) :
- **`docs/specs/spec-v6-balades-komoot.md` : la spec en cours pour les balades et le style des écrans (rendu façon Komoot, fiche de balade, arrêts, données Watch, partage en direct). Elle fait foi sur la V5, la V4 et la V3 pour ces sujets.**
- **`docs/design/contexte-flair.md` : le contexte du produit (personas, règles, décisions, où vivent les choses). À lire en premier.**
- **`docs/specs/spec-v3-simplification.md` : la spec en cours (refonte « Billy, le jeu »). Elle fait foi sur toutes les autres en cas de divergence.**
- `docs/specs/version-publique.md` : la première version publique, gratuite et sur le web (T-126) : sessions, ce qui est coupé, comment l’ouvrir
- `docs/specs/arbre-competences.md` : les 10 compétences, leurs 5 étapes, les exercices de chaque étape et le rythme des séances
- `docs/specs/questionnaire-depart.md` : le questionnaire de départ, question par question
- `docs/specs/communaute.md` : comptes des amis (10 max, créés par Martin), installation, la meute, carte des spots, « Marquer »
- `docs/specs/spec-v1.md` : santé, calendrier, journal, documents, connexion — toujours valable hors des points changés par la V3
- `docs/specs/spec-v2-dressage.md` : logique interne du dressage (catalogue, paliers, XP) réutilisée par la V3 ; son interface est remplacée
- `docs/style-guide.html` : style guide (couleurs et contrastes, typo, boutons, composants, éléments de jeu, écriture) — à respecter pour tout nouvel écran
- `docs/maquettes/README.md` : tokens visuels ; les maquettes `V3-*` font foi pour les écrans refondus
- Contexte seulement : `docs/recherche/` (audit UX, recherche dressage)
- `.claude/skills/apple-design/` : skill de revue UI fondé sur les guidelines d'Apple (HIG).
  À utiliser pour tout nouvel écran ou composant modifié : relire le code avec ce skill avant de pousser.
  Ordre de priorité en cas de conflit : spec V3 et maquettes V3 > style guide > HIG.
  Billy est une app web affichée dans iOS : appliquer les principes, l'accessibilité, la typo,
  les couleurs, la mise en page et les textes ; les conventions iOS natives seulement si elles
  ne contredisent pas la spec.

## Principes UX (non négociables)

- **Mobile-first** : conçu pour 375–430 px de large, testé en premier à 390 px.
- **Une action principale par écran**, visible sans scroller.
- **Ajout en 2 taps maximum** depuis l'accueil (photo, note, événement, document).
- **Zones tactiles ≥ 44 px**, actions principales dans la moitié basse de l'écran (pouce).
- **Pas d'écran vide ou d'onglet « bientôt »** : un état vide propose toujours l'action pour le remplir.
- **Français partout**, dates au format `13 mai 2026`, âges en langage naturel (« 5 mois et 3 jours »).
- Heures au format « 19 h » ou « 19 h 30 » (jamais « 07:00 PM ») ; espace insécable avant « ? ! : ; » (et dans « 25 min »).
- **Hors ligne d'abord** : tout se consulte sans réseau, les ajouts se synchronisent au retour du réseau.
- **Aucune sauvegarde manuelle** : les données vivent dans Firestore, jamais uniquement dans le navigateur.
- **Import uniquement** : l'app n'ouvre jamais l'appareil photo. Photos et documents viennent de la photothèque ou de l'app Fichiers.
- Accessibilité : contrastes WCAG AA, labels sur tous les champs et boutons icône.

## Contraintes iPhone (PWA iOS)

- Installation : Safari › Partager › « Sur l'écran d'accueil ». Manifest + `apple-touch-icon` 180 px + `apple-mobile-web-app-capable`.
- Respecter les zones sûres : `viewport-fit=cover` et `env(safe-area-inset-*)` (encoche, barre d'accueil).
- Import de photos : `<input type="file" accept="image/*" multiple>` **sans** attribut `capture`.
  iOS convertit le HEIC en JPEG à l'import ; si un fichier HEIC passe quand même, afficher un message clair.
- Import de documents : `<input type="file" accept="application/pdf,image/*" multiple>` (ouvre Photos ou Fichiers).
- Pas de `window.open` ni de popups : ils se comportent mal en mode écran d'accueil.
- Champs de saisie en 16 px minimum (sinon Safari zoome au focus).
- Tester dans Safari iOS (ou le simulateur Xcode) avant de valider un écran ; Chrome desktop ne suffit pas.

## Stack

| Rôle | Choix |
| --- | --- |
| Build | Vite + React + TypeScript (strict) |
| Style | Tailwind CSS, tokens repris de `docs/maquettes/README.md` |
| Routing | React Router en `HashRouter` (compatible GitHub Pages) |
| Connexion | Firebase Authentication, **e-mail + mot de passe** (un seul compte, créé dans la console) |
| Données | Cloud Firestore avec `persistentLocalCache` (taille de cache illimitée) |
| Fichiers | Dans Firestore aussi (type `Bytes`), **pas de Cloud Storage** — voir Règles techniques |
| PWA | `vite-plugin-pwa` (`registerType: 'autoUpdate'`), web seulement |
| App iOS | Capacitor 8 (`@capacitor/core`, `@capacitor/ios`, `@capacitor/cli`), Swift Package Manager |
| Dates | `date-fns` avec la locale `fr` |
| Tests | Vitest + Testing Library, émulateurs Firebase en local |

Ne pas ajouter de dépendance sans raison claire ; préférer du code simple.

## Budget : 0 €

Le projet Firebase reste sur le **plan Spark (gratuit)**. Jamais de fonctionnalité qui exige le plan Blaze
(Cloud Storage, Cloud Functions, etc.). Quotas Spark à respecter :
1 Gio stocké, 50 000 lectures / jour, 20 000 écritures / jour, 10 Gio de transfert / mois.
Sur Spark, un dépassement bloque jusqu'au lendemain mais ne facture rien.

## Commandes

```bash
npm install
npm run dev                # serveur local
npm run build              # build de production
npm run preview            # tester le build (et la PWA)
npm test                   # tests unitaires
npm run emulators          # Auth + Firestore en local (demande Java 21+)
npm run test:e2e           # parcours Playwright (deux builds : v1 et carte, voir e2e/README.md)
npm run emulators:user     # crée le compte de test de l'émulateur
npm run dev:emu            # serveur local branché sur les émulateurs
npm run build:ios          # build iOS (chemins relatifs) + copie dans ios/ ; puis npx cap open ios
```

Configuration Firebase dans `.env.local` (variables `VITE_FIREBASE_*`), jamais commitée.
Un `.env.example` liste les variables attendues.

## Structure

```
src/
  firebase/     # init, auth, accès Firestore, stockage des fichiers en Bytes, types, seed
  features.ts   # ce qui est montré ou caché dans cette version (WALK_MAP)
  features/
    start/      # les trois questions du départ, la bienvenue, le questionnaire complet
    billy/      # onglet Apprendre
    auth/       # écran de connexion
    today/      # écran Aujourd'hui
    calendar/   # événements, rappels, poids
    journal/    # entrées, photos, tags
    training/   # onglet Dressage : boss, séances, expositions (logique : docs/specs/spec-v2-dressage.md ; interface : docs/specs/spec-v3-simplification.md)
    profile/    # profil de Billy, contacts, documents, compte
  content/      # catalogue commun du dressage (boss, paliers, exercices, traits), le même pour tous
  components/   # composants UI partagés (Button, Sheet, TabBar, EmptyState, Field…)
  native.ts     # isNative() : seul point d'entrée du code propre à l'app iOS
  lib/          # utilitaires (âge, récurrences, compression d'image, découpage de fichiers, export .ics, XP, paliers, météo)
firestore.rules
firebase.json
capacitor.config.ts   # app iOS (appId fr.lanrezac.billy)
ios/                  # projet Xcode généré par Capacitor (ios/App/App/public n'est pas commité)
docs/
```

## Règles techniques

- **Images** (photos et pages de documents) : compressées côté client avant envoi
  (photo : 1280 px max, JPEG 0,75 ; page de document : 2000 px max, JPEG 0,8 ; miniature 400 px, JPEG 0,7).
  Chaque image va dans son propre document Firestore `files/{id}` en `Bytes`, toujours < 900 Ko.
  Si une image compressée dépasse 900 Ko, réduire encore la qualité.
- **PDF** : découpés en morceaux de 750 Ko dans `files/{id}/chunks/{n}` et recollés à l'ouverture.
  Taille max d'un PDF importé : 8 Mo (message clair au-delà).
- **Affichage** : `Bytes` → `Blob` → `URL.createObjectURL`, libérée au démontage du composant.
  Les listes chargent seulement les miniatures ; l'image pleine résolution à l'ouverture.
- **Sécurité** : tout sous `users/{uid}/…` ; `firestore.rules` n'autorise que le propriétaire. Rien n'est public.
  App de test privée (T-127, `docs/setup/test-prive.md`) : inscriptions fermées dans Firebase, Martin crée chaque compte.
- **Hors ligne** : les écritures faites hors ligne partent seules au retour du réseau ; afficher
  « en attente d'envoi » sur les éléments concernés (`hasPendingWrites`).
- **Dates** : stockées en ISO `YYYY-MM-DD` (sans heure) ; toute la logique d'âge et de récurrence
  dans `src/lib/`, avec des tests.
- **Évolution du modèle** : nouveaux champs toujours optionnels côté lecture ; ne jamais casser l'existant.
- Composants petits, logique métier hors des composants.

## Déploiement

App iOS : pas de déploiement automatique ; `npm run build:ios` puis Run dans Xcode (voir `docs/ios.md`).

Web :

GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) à chaque push sur `main`.
`base` de Vite = `/<nom-du-repo>/` ; manifest et service worker doivent utiliser ce chemin.
Les variables `VITE_FIREBASE_*` viennent des secrets du repo (ce ne sont pas des secrets au sens
sécurité : la protection vient de `firestore.rules`). Ajouter `<user>.github.io` aux domaines autorisés de Firebase Auth.

## Rythme et limites (décision de Martin, 10 nov. 2026)

- **Pause des nouveautés jusqu'au 24 novembre 2026** : on finit le lot lancé (R-110 à R-115, T-123, T-124), puis
  seulement des corrections (R-xxx). Toute nouvelle idée va en Backlog, sans maquette ni prompt.
- **5 tickets au plus en « À faire » + « En cours » pour Claude.** Un nouveau n'entre que quand un autre passe en Done.
  Le lot en cours au 10 nov. est l'exception.
- **Une seule boucle** : sortir le chien, revoir ce qu'il a vécu, lui apprendre quelque chose, garder sa santé à jour.
  Une fonction qui ne sert aucune des quatre est gelée (comme la meute), pas étendue.
- **Rythme** : lundi = livraison du lot de la semaine ; mercredi = recette sur l'iPhone ; dimanche = tri du Backlog
  (2 décisions au plus).

## Façon de travailler

- Suivre l'ordre de réalisation de la spec en cours (§ 11 de la V3) : une étape à la fois, s'arrêter au critère de fin et me demander de valider.
- Une fonctionnalité = un commit clair.
- Si une décision UX n'est pas couverte par la spec ou les maquettes, prendre l'option la plus simple et me la signaler.
