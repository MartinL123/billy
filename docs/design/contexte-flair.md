# Billy Flair — contexte du projet (mis à jour le 28 décembre 2026)

À lire avant toute proposition ou tout code. En cas de désaccord, la décision la plus récente de Martin l'emporte.
La version d'octobre est dans `docs/archives/contexte-flair-2026-10-22.md`.

## 1. Le produit

- **Billy Flair** est l'app ; **Billy** est le chien de Martin. Le chien inventé des tests s'appelle Oslo.
- Promesse : « Toute la vie de votre chien au même endroit, et chaque jour un petit pas pensé pour lui. »
- **Un site web responsive**, hébergé sur GitHub Pages, à installer sur l'écran d'accueil. Pas d'app iPhone.
- **Gratuite.** Des publicités pourront la financer plus tard. Ne jamais écrire « sans publicité ».
- Conçue pour des inconnus, d'abord les nouveaux maîtres. Les inscriptions sont fermées : Martin crée chaque compte.
- La boucle : sortir le chien, revoir ce qu'il a vécu, lui apprendre quelque chose, garder sa santé à jour.
  Une fonction qui ne sert aucune des quatre est mise en pause.

## 2. La version 1, en ligne depuis le 28 décembre 2026

| Onglet | À quoi il sert |
| --- | --- |
| Aujourd'hui | La mission du jour, puis une courte liste pour la journée. Seule page avec « Commencer » |
| Apprendre | Le chemin du chien : ce qu'il apprend et où il en est. Pas de mission ici |
| Journal | Sorties, souvenirs, progrès |
| Santé | Soins, poids, repas, documents |

Le profil s'ouvre par la photo du chien. Carte, GPS, suivi en direct et boutique sont **cachés, pas supprimés**.
Les balades et les tracés déjà enregistrés ne doivent jamais être effacés.

## 3. Pour qui (vérifier chaque écran avec eux)

| Persona | Qui | L'écran est bon si |
| --- | --- | --- |
| Josiane | 64 ans, peu à l'aise, texte agrandi | Elle comprend en 5 secondes |
| Les Moreau | Famille, enfants de 9 et 12 ans | Ils lancent une mission en 30 secondes |
| Léo | 24 ans, joueur | Il sent qu'il progresse |
| Martin | Maître impliqué, UX designer | Il note tout sans effort |

## 4. Règles non négociables

- L'iPhone d'abord (390 × 844), lisible à 320 px et en texte agrandi ; puis l'iPad et l'ordinateur.
- **Une seule action principale par écran**, en orange `#BF5519`, visible sans défiler.
- Deux boutons voisins ont le même gabarit : `btn-primary` (vert plein) agit, `btn-secondary` (vert clair) montre.
- Tout ajout en 2 touchers depuis l'accueil ; zones tactiles ≥ 44 px ; contrastes WCAG AA ; champs ≥ 16 px.
- Français simple, vouvoiement, textes au masculin ; dates « 13 mai 2026 », heures « 19 h » ;
  espace insécable avant « ? ! : ; ».
- Aucun reproche : rien ne baisse après un mauvais jour, un soin dépassé n'est jamais écrit en rouge.
- Un progrès se montre en image, jamais « 3 sur 5 ». Pas d'XP affichée, pas de classement.
- Jamais d'écran vide : une phrase, et le bouton qui le remplit.
- Animations coupées avec « Réduire les animations ».
- **Sortie** = tout moment dehors ; **balade** = une sortie avec un tracé ; **souvenir** = un mot ou une photo.

## 5. Où vivent les choses

| Quoi | Où |
| --- | --- |
| Vue d'ensemble, décisions, points à compléter | [La Bible de Billy Flair](https://claude.ai/artifact/PLNGEztheeQcwJ2ckZTdaZ) |
| Maquettes et style guide | [Billy Flair — toutes les maquettes](https://claude.ai/artifact/3Tg6sSoK86qXZCyisRjN1X), rien dans Figma |
| Marketing et concurrents | [Plan marketing de Billy Flair](https://claude.ai/artifact/Az3vEVGeTsyyu4CJCYL2CQ) |
| Tickets | [Kanban Notion](https://app.notion.com/p/3a5fb2fe22de80148c4fc02c248000af), projet Billy |
| Audits | [Journal des audits UX](https://app.notion.com/p/3fdfb2fe22de8020beb5e944b63ef8fd) |
| App en ligne | https://martinl123.github.io/billy/ |

Un seul document par sujet : ajouter une page à un document existant, ne pas en créer un nouveau.

## 6. Décisions du 28 décembre 2026

| Décision | Remplace |
| --- | --- |
| Site web responsive, pas d'app iPhone | L'app Capacitor d'octobre |
| Quatre onglets | Les trois onglets du 17 octobre |
| Style « La piste » | Le rendu façon Komoot du 22 octobre |
| Trois questions au départ | Le questionnaire complet dès l'arrivée (il reste dans le profil) |
| Gratuite, publicités plus tard | Le freemium à 29 € par an |
| Pas de marketing avant un usage prouvé | |
| Trois étapes : 10 testeurs, 100 invités, ouverture à tous | |

Mettre en ligne pour tester est permis. Ouvrir les inscriptions ou lancer Billy Flair au public demande l'accord de Martin.

**Choix de Claude, à confirmer** : la mission dure 3 minutes pour tous les chiens, comme promis (« Trois minutes par
jour »). En ligne depuis le 28 décembre 2026 ; à valider par l'éducateur ou l'éducatrice (T-069).
