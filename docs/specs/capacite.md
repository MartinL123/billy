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

« 200 lectures » : à l'ouverture, l'app relit tout le compte (`src/firebase/store.tsx`), une lecture par document, dès
que la dernière ouverture date de plus de 30 minutes. Le compte de démonstration, 6 semaines de vie, a 184 documents ;
un compte grossit de 4 documents par jour environ. « 4 ouvertures par jour » est une hypothèse.

## Avant les 100 invités (T-135)

1. Relire moins à l'ouverture. « 60 jours » ne suffirait pas : un compte invité depuis moins de deux mois est relu en entier
   quand même (mesure du 29 décembre 2026 : 184 documents à 6 semaines). Piste retenue : écouter le serveur sur les
   14 derniers jours, lire le reste dans la mémoire de l'appareil (`onSnapshot` avec `source: 'cache'`), et tout relire une
   fois par semaine. Estimation : 4 × 70 + 200 / 7, soit 310 lectures par personne et par jour, 31 000 pour 100 personnes.
   À régler avant de coder : un vieux souvenir modifié ou supprimé sur un autre appareil doit se voir tout de suite (une
   marque dans le document du compte, qui déclenche la relecture complète).
2. Relever le stockage réel des testeurs, puis choisir : 8 Mo par compte, ou passer au plan payant avec un plafond.

## Limiter la place dans les règles, et pas seulement dans l'app (étudié le 29 décembre 2026, T-148)

Aujourd'hui, l'app refuse un fichier quand l'espace est plein, mais quelqu'un qui contourne l'app peut écrire autant qu'il veut
dans son propre compte. Les règles Firestore ne savent pas additionner la taille des documents d'un compte. Il faudrait :

1. écrire chaque fichier et le compteur `usage.bytes` dans le même envoi, et vérifier les deux ensemble (`getAfter`) ;
2. interdire de baisser le compteur sans supprimer un fichier, donc retirer le recalcul fait par l'app (`setUsage`) ;
3. limiter aussi le nombre et la taille des autres documents, sinon la place se remplit par les textes.

Les appareils gardant une ancienne version de l'app ne pourraient plus ajouter de photo. **Pas codé** : beaucoup de risque
pour les comptes actuels, et inutile tant que les inscriptions sont fermées. Avant l'ouverture, commencer par App Check et
une alerte de dépense, qui protègent mieux pour moins de changements.
