# Deux dépôts : le code privé, le site public

Décision de Martin (28 décembre 2026) : le code de Flair et son historique deviennent privés. Avec un compte GitHub
gratuit, un dépôt privé ne peut pas servir GitHub Pages : le site construit part donc dans un dépôt public à part.

| Dépôt | Visibilité | Contenu |
| --- | --- | --- |
| `billy-code` (l'ancien `billy`) | privé | code, documents, historique, secrets |
| `billy` (nouveau) | public | le site construit, un seul commit remplacé à chaque mise en ligne |

L'adresse ne change pas : https://martinl123.github.io/billy/. Rien à refaire dans Firebase, Xcode ou sur les téléphones.

## A. Préparer (le site ne bouge pas)

1. [Créer un dépôt](https://github.com/new) `billy-site`, **public**, vide (sans README).
2. Dans le Terminal : `ssh-keygen -t ed25519 -N "" -C site -f ~/Desktop/cle-site`
3. `billy-site` › Settings › Deploy keys › Add deploy key : coller le contenu de `cle-site.pub`, cocher **Allow write access**.
4. `billy` › Settings › Secrets and variables › Actions :
   - onglet Secrets, `SITE_DEPLOY_KEY` : tout le contenu de `cle-site` (le fichier sans `.pub`) ;
   - onglet Variables, `SITE_REPO` : `billy-site`.
   Puis supprimer les deux fichiers du Bureau.
5. `billy` › Actions › Déploiement GitHub Pages › Run workflow › branche **`site-a-part`**. Attendre la coche verte.
6. `billy-site` › Settings › Pages › Deploy from a branch › `main`, `/ (root)`.

**S'arrêter ici** et vérifier que `billy-site` contient `index.html` et `assets`, sans code source.

## B. Basculer (le site est coupé quelques minutes)

1. `billy` › Settings › General : renommer en `billy-code`.
2. **Tout de suite, sur chaque ordinateur qui a le code** :
   `git remote set-url origin https://github.com/MartinL123/billy-code.git`
   Sans cela, un envoi pourrait partir vers le nouveau dépôt public `billy`.
3. `billy-site` › Settings › General : renommer en `billy`.
4. `billy-code` › Settings › Secrets and variables › Actions › Variables : supprimer `SITE_REPO`.
5. `billy-code` › Settings › General › Danger Zone › Change visibility › **Private**.
6. Fusionner `site-a-part` dans `main` : la mise en ligne repart toute seule.
7. Vérifier : le site s'ouvre, l'app iPhone aussi, et `billy-code` est introuvable en navigation privée.

## Revenir en arrière

Renommer `billy` en `billy-site`, puis `billy-code` en `billy`, le repasser en public, et annuler la fusion de
`site-a-part`. L'historique redevient alors visible.

## Limites

- Ce qui a déjà été copié ou mis en cache ailleurs pendant que le dépôt était public ne peut pas être repris.
- Le site reste public : son code compilé se lit. La protection des données vient de `firestore.rules`.
