# Sauvegarder et remettre les données (T-140)

Une commande copie toute la base Firebase (textes, photos, documents, tous les comptes) dans un seul fichier du Mac, dans
le dossier `Flair-sauvegardes`. Une autre la remet en place. Rien à payer, rien n'est modifié en ligne par la sauvegarde.

**Quand :** avant le premier testeur, puis avant chaque grosse mise en ligne, et une fois par semaine pendant le test.

## La première fois : la clé (2 minutes)

1. Ouvrir https://console.firebase.google.com/project/billy-suivi-chien/settings/serviceaccounts/adminsdk
2. « Générer une nouvelle clé privée », puis « Générer la clé ». Un fichier `.json` arrive dans Téléchargements.
3. Dans le Terminal, le ranger au bon endroit :

```bash
mkdir -p ~/Flair-sauvegardes
mv ~/Downloads/billy-suivi-chien-firebase-adminsdk-*.json ~/Flair-sauvegardes/cle.json
```

Cette clé ouvre toutes les données : ne l'envoyer à personne, ne la coller dans aucune discussion. Perdue ou partagée par
erreur : la supprimer dans la console Google Cloud (Comptes de service › Clés), puis en créer une autre.

## Sauvegarder

```bash
npm run sauvegarde
```

À la fin : « Sauvegarde faite et relue », le nombre de documents et l'emplacement du fichier. La copie est relue en entier
avant d'être annoncée. Les copies de plus de 30 jours sont effacées, sauf les 2 dernières. Pour se protéger d'une panne
du Mac, copier de temps en temps le dossier sur un disque externe (sans `cle.json`).

## Remettre

Toujours essayer d'abord dans les émulateurs (`npm run emulators` dans un autre terminal) :

```bash
npm run restaurer                                  # la dernière copie, dans les émulateurs
npm run restaurer -- --vrai --compte a@b.fr        # la vraie base, un seul compte
npm run restaurer -- --vrai                        # la vraie base, tout
npm run restaurer -- ~/Flair-sauvegardes/flair-….jsonl.gz --vrai   # une copie précise
```

Sur un appareil déjà utilisé, une sortie ou une séance restaurée de plus de 14 jours peut mettre jusqu'à 7 jours à réapparaître
(l'app ne relit tout qu'une fois par semaine, T-135). Elle est bien en ligne : un appareil neuf la montre tout de suite.

- Seul ce qui **manque** est remis ; ce qui existe en ligne ne change pas. `--ecraser` remplace aussi ce qui a changé
  depuis la copie : à garder pour des données abîmées.
- `--vrai` demande de taper le nom du projet avant d'écrire.
- Ce qu'une personne a supprimé exprès depuis la copie revient aussi : préférer `--compte`, et ne pas remettre un compte
  dont la personne a demandé l'effacement.

## Limites

- **Les mots de passe ne sont pas copiés**, seulement la liste des comptes (identifiant et e-mail). Si un compte est
  supprimé dans Firebase, le recréer avec le même identifiant avant de remettre ses données.
- Une lecture par document : la commande s'arrête au-delà de 25 000, la moitié du quota gratuit du jour. Au-delà, il
  faudra copier en plusieurs fois.
- Le transfert gratuit est de 10 Gio par mois : une base pleine (1 Gio) peut être copiée environ 9 fois par mois.
- Les copies ne sont pas chiffrées : garder FileVault activé sur le Mac.
- Quelqu'un demande l'effacement de ses données : après la suppression de son compte, refaire une sauvegarde et jeter
  les anciennes.

Tests : `npm run test:rules` (`tests/sauvegarde.test.ts`), dans les émulateurs. L'export d'une seule personne est dans
l'app : Profil › Vos données et vous › « Exporter mes données ».
