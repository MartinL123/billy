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

1. Ne lire à l'ouverture que les 60 derniers jours ; le reste à la demande.
2. Relever le stockage réel des testeurs, puis choisir : 8 Mo par compte, ou passer au plan payant avec un plafond.
