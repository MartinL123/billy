# Capacité : combien de comptes avec le Firebase gratuit (T-130)

Limites du plan Spark ([tarifs Firestore](https://cloud.google.com/firestore/pricing), relus le 28 décembre 2026) :
1 Gio stocké, 50 000 lectures et 20 000 écritures par jour, 10 Gio de transfert par mois. Au-delà, l'app est bloquée
jusqu'au lendemain ; rien n'est facturé.

## Ce qui est fait

- Un compte créé à partir du 29 décembre 2026 a **20 Mo** pour ses photos et documents ; les comptes d'avant gardent
  leurs 80 Mo (`src/lib/usage.ts`, `quotaFor`). Le texte reste toujours possible.
- 20 Mo, c'est environ 60 photos (hypothèse : 300 Ko par photo, miniature comprise ; à revoir avec de vrais comptes).
- La limite est vérifiée par l'app, pas par `firestore.rules` : elle protège d'un usage normal, pas d'un abus.

## Ce que cela permet

| Étape du plan marketing | Stockage | Lectures par jour | Verdict |
| --- | --- | --- | --- |
| 10 testeurs | 10 × 20 Mo = 200 Mo, plus 10 anciens comptes à 80 Mo au pire : 1 000 Mo sur 1 024 | 10 × 4 ouvertures × 200 = 8 000 | Ça tient |
| 100 invités | 100 × 20 Mo = 2 000 Mo si tous sont pleins | 100 × 4 × 200 = 80 000 | **Ne tient pas** |

« 200 lectures », avant T-135 : à l'ouverture, l'app relisait tout le compte (`src/firebase/store.tsx`), une lecture par document, dès
que la dernière ouverture date de plus de 30 minutes. Le compte de démonstration, 6 semaines de vie, a 184 documents ;
un compte grossit de 4 documents par jour environ. « 4 ouvertures par jour » est une hypothèse.

## Avant les 100 invités (T-135)

1. **Relire moins à l'ouverture : codé le 29 décembre 2026** (`src/firebase/sync.ts`, `src/lib/fullSync.ts`). Les suivis datés
   (séances, sorties, expositions, missions, points, os) ne changent plus une fois passés : le serveur n'est lu que sur 14 jours,
   le reste vient de la mémoire de l'appareil, et tout est relu une fois par semaine, ou tout de suite si la mémoire a perdu des
   éléments. Souvenirs, soins, poids et documents sont toujours relus en entier : on peut les modifier longtemps après.
   - Mesuré sur le compte de démonstration (6 semaines) : 184 lectures par ouverture avant, 105 après.
   - Calculé à 4 ouvertures par jour : environ 430 lectures par personne au lieu de 740, soit 115 personnes par jour au lieu
     de 65 dans l'offre gratuite. L'écart grandit avec l'âge du compte, car les suivis n'augmentent plus les lectures.
   - Limite : une sortie de plus de 14 jours modifiée ou restaurée ailleurs peut mettre jusqu'à 7 jours à se voir ici.
2. Relever le stockage réel des testeurs. Martin garde l'offre gratuite (29 décembre 2026) : il faudra donc baisser la place par
   compte, à 8 Mo par exemple, avant 100 invités.

## Limiter la place dans les règles, et pas seulement dans l'app (étudié le 29 décembre 2026, T-148)

Aujourd'hui, l'app refuse un fichier quand l'espace est plein, mais quelqu'un qui contourne l'app peut écrire autant qu'il veut
dans son propre compte. Les règles Firestore ne savent pas additionner la taille des documents d'un compte. Il faudrait :

1. écrire chaque fichier et le compteur `usage.bytes` dans le même envoi, et vérifier les deux ensemble (`getAfter`) ;
2. interdire de baisser le compteur sans supprimer un fichier, donc retirer le recalcul fait par l'app (`setUsage`) ;
3. limiter aussi le nombre et la taille des autres documents, sinon la place se remplit par les textes.

Les appareils gardant une ancienne version de l'app ne pourraient plus ajouter de photo. **Pas codé** : beaucoup de risque
pour les comptes actuels, et inutile tant que les inscriptions sont fermées. Avant l'ouverture, commencer par App Check et
une alerte de dépense, qui protègent mieux pour moins de changements.
