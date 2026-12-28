# Flair en test privé (T-127)

Décision de Martin (28 décembre 2026) : l'app n'est ouverte qu'aux personnes qu'il choisit, et la restriction tient côté
serveur. Un compte n'a accès à rien tant que sa fiche `testeurs/{uid}` n'existe pas dans Firestore. L'app ne peut ni la
créer ni la modifier : seule la console Firebase (ou une clé d'administration) le peut.

## À faire une fois, dans cet ordre

1. **Fermer les inscriptions.** Authentication › Paramètres › Actions des utilisateurs : décocher « Activer la création
   (inscription) ». Garder « Activer la suppression » : les testeurs peuvent effacer leur compte. Dans « Mode de
   connexion », ne laisser que « Adresse e-mail/Mot de passe ».
2. **Faire le tri.** Authentication › Utilisateurs : supprimer tout compte inconnu.
3. **Créer la liste, avant les règles.** Firestore › Données › nouvelle collection `testeurs` ; pour chaque personne, un
   document dont l'identifiant est son **UID** (copié dans Utilisateurs), sans champ. **Commencer par soi-même**, puis les
   amis et les proches invités à regarder. Un oublié ne perd pas ses données déjà envoyées, mais ce qu'il ajoute
   entre-temps est refusé.
4. **Publier les règles**, depuis cette branche : `npx firebase deploy --only firestore:rules --project billy-suivi-chien`
5. **Vérifier.** Créer un compte d'essai dans la console sans le mettre sur la liste : il ne doit rien pouvoir
   enregistrer. Ajouter sa fiche : il entre. Le supprimer ensuite, compte et fiche.

## Ajouter ou retirer quelqu'un

- Ajouter : créer le compte dans la console (mot de passe long et unique), puis sa fiche dans `testeurs`.
- Retirer : supprimer sa fiche. Le serveur lui refuse tout aussitôt ; ce que son téléphone a déjà en mémoire y reste.
  Désactiver aussi son compte. Ses liens « Suivre » encore ouverts restent lisibles : les supprimer dans `live`.

## Ce que cela ne couvre pas

- Le compte Google et le compte GitHub de Martin ouvrent tout : validation en deux étapes sur les deux.
- La clé de service (secret GitHub `FIREBASE_SERVICE_ACCOUNT`, rappel du soir) passe outre les règles.
- Un testeur qui donne son mot de passe donne son accès : pas de deuxième facteur dans l'app.
- Un lien « Suivre » se lit sans compte, par qui le reçoit : c'est son rôle.
- Le site et le dépôt sont publics : le code et les documents se lisent, pas les données.
- Quelqu'un peut appeler le serveur en boucle et épuiser le quota gratuit du jour : l'app serait bloquée jusqu'au
  lendemain, sans fuite. App Check réduirait ce risque ; pas encore en place.
- Les données ne sont pas chiffrées de bout en bout : Martin et Google peuvent techniquement les lire.
