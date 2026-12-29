# Billy Flair en test privé (T-127)

Décision de Martin (28 décembre 2026) : l'app n'est ouverte qu'aux personnes qu'il choisit. Les inscriptions sont fermées
côté serveur, dans Firebase : sans compte créé par Martin, personne n'entre. La liste des comptes est donc la liste des
testeurs ; il n'y en a pas de deuxième à tenir (une collection `testeurs` a été essayée puis retirée le même jour).

## Réglages dans la console Firebase

1. **Inscriptions fermées.** Authentication › Paramètres › Actions des utilisateurs : « Activer la création
   (inscription) » décoché, puis **Enregistrer**. Garder « Activer la suppression ». Dans « Mode de connexion », ne laisser
   que « Adresse e-mail/Mot de passe ».
2. **Comptes connus seulement.** Authentication › Utilisateurs : supprimer tout compte inconnu.
3. **Règles** (sans urgence) : cette branche ferme la meute aux comptes qui n'en font pas déjà partie. Les publier ne
   bloque aucun compte existant : `npx firebase deploy --only firestore:rules --project billy-suivi-chien`

## Ajouter ou retirer quelqu'un

- Ajouter : créer le compte dans la console, avec un mot de passe long et unique.
- Retirer : désactiver ou supprimer son compte. Une session déjà ouverte peut encore marcher jusqu'à une heure ; ce que son
  téléphone a en mémoire y reste. Supprimer ses liens « Suivre » dans `live`, et sa fiche dans `viewers` s'il suivait un chien.

## Ce qu'un compte voit

- Ses propres données. Jamais celles d'un autre, sauf si cette personne l'a invité à suivre son chien.
- L'espace commun de la meute : prénoms, spots, passages. Après publication des règles, seulement s'il y était déjà.

## Ce que cela ne couvre pas

- Le compte Google et le compte GitHub de Martin ouvrent tout : validation en deux étapes sur les deux.
- La clé de service (secret GitHub `FIREBASE_SERVICE_ACCOUNT`, rappel du soir) passe outre les règles.
- Un testeur qui donne son mot de passe donne son accès : pas de deuxième facteur dans l'app.
- Un lien « Suivre » se lit sans compte, par qui le reçoit : c'est son rôle.
- Le site est public : son code compilé se lit, pas les données.
- Un compte existant peut appeler le serveur en boucle et épuiser le quota gratuit du jour : l'app serait bloquée jusqu'au
  lendemain, sans fuite.
- Les données ne sont pas chiffrées de bout en bout : Martin et Google peuvent techniquement les lire.
