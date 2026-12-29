# Billy Flair, première version publique (T-126)

Demande de Martin (27 décembre 2026) : aller au bout de ses projets et voir s'ils prennent. Lecture retenue : une
version **gratuite, sur le web, assez petite pour être finie**. L'app iOS n'en fait pas partie (compte Apple gratuit :
elle expire au bout de 7 jours). Rien n'est ouvert, fusionné ni publié sans l'accord de Martin.

> **28 décembre 2026 : Martin veut d'abord une app de test privée**, réservée aux personnes qu'il choisit (T-127,
> `docs/setup/test-prive.md`). L'ouverture à tous (session 5) est en attente ; la création de compte reste fermée.
> Pour ouvrir un jour, il faudra aussi réactiver la création de compte dans la console Firebase.

## Les sessions (chacune finit par un test de Martin)

| # | Ce qui est fait | Ce que Martin teste |
| --- | --- | --- |
| 1 · codée | Un inconnu comprend l'app, crée son compte, peut tout effacer ; la meute est fermée aux nouveaux comptes | Créer un compte, répondre à deux questions, le supprimer |
| 2 · codée | Le parcours sans app iPhone : l'accueil des nouveaux, l'installation et les réglages ne promettent plus la Watch, le GPS ni le rappel du soir sur le web ; premier écran « en test privé » ; aperçu du lien partagé | Une journée d'usage dans Safari |
| 3 · en partie | Les conseils : phrases sans source retirées ou adoucies, vétérinaire cité. Restent les rythmes à faire valider (`docs/profondeur/04-fiche-contenu.md`, fiche à imprimer) | Relire les textes, montrer la fiche au vétérinaire |
| 4 | La capacité : 80 Mo par compte, c'est une douzaine de comptes pleins dans le Gio gratuit. Baisser la limite des nouveaux comptes, compter les lectures | Voir le nombre de comptes possibles |
| 5 | L'ouverture : réglages ci-dessous, puis la page qui fait venir les gens | Feu vert, puis les premiers inscrits |

Coupé de cette version : meute, boutique et os, Watch, widgets, suivi en direct depuis l'iPhone, abonnement payant.

## Ouvrir (session 5, avec Martin)

La création de compte est **fermée par défaut** : fusionner cette branche ne l'ouvre pas.

1. Publier `firestore.rules` dans la console Firebase, **avant** le reste.
2. Vérifier que Authentication › Settings › User actions autorise la création de compte. Si elle l'est déjà, un inconnu
   peut sans doute créer un compte sans passer par l'app : raison de plus pour publier les règles d'abord.
3. Choisir une adresse de contact publique, puis ajouter `VITE_SIGNUP_OPEN=true` et `VITE_CONTACT_EMAIL` au build
   (`.github/workflows/deploy.yml`).
4. Relire « Vos données et vous » (`src/features/auth/Privacy.tsx`) : écrite par Claude, pas relue par un juriste ;
   vérifier la région Firebase et les mentions légales à ajouter.

## Essayer sur son Mac, sans toucher aux vraies données

`npm run emulators` dans un terminal, `npm run dev:emu` dans un autre, puis http://localhost:5173/billy/ (création ouverte).
