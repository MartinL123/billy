# Qui revient pendant le test privé (T-139)

La décision après le test tient à un chiffre : 4 testeurs sur 10 encore actifs en semaine 4. La page `#/testeurs` le donne.

## Ce qui est gardé

Un document par testeur qui a dit oui, `testWeeks/{uid}` : son e-mail, le jour de son accord, et les numéros (1 à 4) des
semaines où il a noté au moins une chose. Ni quoi, ni quel jour, ni texte, ni photo. Les semaines se comptent depuis
l'accord de chacun, et le suivi s'arrête seul après la quatrième.

Compte comme une activité : une mission, une sortie, un soin fait, un souvenir, une pesée, un document, un jour de repos.
Ouvrir l'app ne compte pas (`isActivity`, `src/lib/testWeeks.ts`).

L'accord se donne sur Aujourd'hui (une seule fois) et se change dans Profil › « Vos données et vous ». L'arrêter, ou
supprimer son compte, efface la ligne. Qui n'a pas répondu ou a dit non n'apparaît pas dans la liste.

## Allumer, dans cet ordre, avant le premier testeur

1. Publier les règles : `npx firebase deploy --only firestore:rules --project billy-suivi-chien`.
2. Console Firebase › Firestore : créer la collection `admins` avec un document vide, dont l'identifiant est l'UID du
   compte de Martin (Authentication › Utilisateurs).
3. GitHub › Settings › Secrets and variables › Actions › Variables : `VITE_TEST_PRIVE` = `1`, puis relancer le déploiement.
4. Ouvrir `https://martinl123.github.io/billy/#/testeurs` avec le compte de Martin.

Sans l'étape 1, un accord donné serait perdu : ne jamais commencer par la 3. Pour tout éteindre, vider la variable et
relancer le déploiement ; la collection `testWeeks` se supprime dans la console une fois la décision prise.
