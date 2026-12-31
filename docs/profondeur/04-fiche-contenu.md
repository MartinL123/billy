# Contenu chien : chaque règle de l'app et sa source

Billy, croisé épagneul × labrador, né le 13 mai 2026 (6 mois le 13 novembre 2026).
Verdicts : **Sourcé** · **À nuancer** (la source dit autre chose) · **Non sourcé** (règle populaire ou choix de
l'app) · **À valider** par la vétérinaire ou l'éducateur. **Seuls eux peuvent valider : rien n'est coché ici.**

## Santé (vétérinaire)

| # | Ce que fait l'app | Source primaire | Verdict |
| --- | --- | --- | --- |
| 1 | Tout vaccin noté reçoit un rappel **annuel** (`lib/events.ts`) | WSAVA 2024 (Squires et al., *J Small Anim Pract*) : chiot, dernière injection à 16 semaines ou plus, **rappel à 26 semaines ou plus** ; adulte, valences essentielles (C, H, P) au plus tous les 3 ans ; leptospirose annuelle là où elle est endémique. [PDF](https://wsava.org/wp-content/uploads/2024/05/2024-Guidelines-for-the-Vaccination-of-Dogs-and-Cats.pdf) | **À nuancer** : l'annuel convient au « L » ; le rappel chiot à 6 mois manque (concerne Billy en novembre) |
| 2 | Rage : « obligatoire pour voyager à l'étranger » (`lib/questionnaire.ts`) | Règlement UE des voyages d'animaux (dès 12 semaines, valable 21 jours après) ; en France aussi pour les catégories 1 et 2 | **Sourcé**, incomplet |
| 3 | Vermifuge **tous les 3 mois**, à tout âge (`lib/events.ts`) | ESCCAP GL1 v8 : chiot jusqu'au sevrage toutes les 2 semaines, puis **mensuel jusqu'à 6 mois** si risque ; adulte de 1–2 à 12 fois par an selon le groupe de risque, 4 fois si inconnu. [PDF](https://www.esccap.org/uploads/docs/k37pvjys_0778_ESCCAP_GL1__Worm_Management_Scheme_Fact_Sheet__Dogs_v8.pdf) | **À nuancer · à valider** |
| 4 | Antiparasitaire puces/tiques **tous les mois**, quel que soit le produit | ESCCAP GL3 (2022) : l'intervalle dépend du produit (4 à 12 semaines, plus pour un collier). [PDF](https://www.esccap.org/uploads/docs/cgqtqpf1_0720_ESCCAP_GL3__English_v19_1p.pdf) | **À nuancer** |
| 5 | Stérilisation « prévue » sans date → rappel « **Parler** de la stérilisation avec son vétérinaire » à 6 mois (`lib/events.ts`) ; plus aucun âge conseillé | Hart et al. 2020, *Front Vet Sci* 7:388 (Labrador mâle : après 6 mois) et 7:472 (croisés de plus de 20 kg adulte : **attendre au moins 1 an**). [7:388](https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2020.00388/full) · [7:472](https://www.frontiersin.org/journals/veterinary-science/articles/10.3389/fvets.2020.00472/full) | **À nuancer · à valider** : Billy dépassera probablement 20 kg |
| 6 | Pesée **une fois par mois** jusqu'à environ 15 mois (`lib/weighing.ts`) | Courbes de croissance (Salt et al. 2017, *PLOS ONE*) ; aucune fréquence publiée trouvée (WSAVA, AAHA) | **Non sourcé · à valider** |
| 7 | « Chiot » avant 6 mois, « senior » dès 8 ans | AAHA 2019 : chiot jusqu'à la fin de la croissance rapide (6–9 mois selon la taille) ; senior = dernier quart de l'espérance de vie | **À nuancer** |
| 8 | **Retiré de l'app** : « Un repas calme, sans le déranger » | Prévention des morsures (AAP, HealthyChildren.org) | **Sourcé** |
| 9 | Puce : 15 chiffres | ISO 11784 ; identification obligatoire en France (I-CAD) | **Sourcé** |

## Exercice et balades (vétérinaire et éducateur)

| # | Ce que fait l'app | Source | Verdict |
| --- | --- | --- | --- |
| 10 | **5 min par mois d'âge, par sortie, 3 sorties par jour**, jusqu'à 12 mois, dit « un repère pour un chiot, à voir avec son vétérinaire » (`lib/walkBudget.ts`, `lib/walkDay.ts`) | Règle attribuée au Kennel Club, texte original non trouvé ; citée comme « 2 fois par jour, jusqu'à la fin de la croissance ». **Sans base scientifique.** Krontveit et al. 2012 (*AJVR* 73:838) : le jeu libre au parc avant 3 mois est associé à moins de dysplasie. Revue Menzies 2025 (*Veterinary Ireland Journal*) : 45–60 min à 4–6 mois, à son rythme, sans intensité | **Non sourcé** ; l'app la triple et l'arrête à 12 mois |
| 11 | Après une grosse balade : « sorties courtes et au calme ». Les articulations ne sont plus citées | Aucune étude ne lie la durée de marche aux articulations ; les données portent sur l'intensité et les escaliers | **Non sourcé** |
| 12 | « Laissez-le renifler à son rythme ». « Ça le fatigue autant qu'une longue marche » est **retiré** | Duranton & Horowitz 2019 (*Appl Anim Behav Sci* 211:61) : le flair rend plus « optimiste » ; rien sur la fatigue | **À nuancer** |
| 13 | 3 sorties fixes (8 h, 13 h, 19 h) | Choix de l'app | **Non sourcé** |

## Dressage et socialisation (éducateur)

| # | Ce que fait l'app | Source | Verdict |
| --- | --- | --- | --- |
| 14 | Séance de **3 min, à tout âge** | Séances de 2 à 5 min, 2 à 3 fois par jour (Today's Veterinary Practice) | **Sourcé** (le seuil de 6 mois non) |
| 15 | Une mission par jour, repos le dimanche. L'objectif de 4 séances par semaine n'est plus montré | Meyer & Ladewig 2008 ; Demant et al. 2011 (*Appl Anim Behav Sci* 133) : l'espacement aide (chiens de laboratoire) | **À nuancer** |
| 16 | Repos le lendemain d'un moment « difficile » | Accumulation des déclencheurs (pratique) ; durée non sourcée | **À nuancer** |
| 17 | « S'il ne mange plus, il est trop stressé : arrêtez et revenez plus facile » | Critère classique de désensibilisation (East Bay SPCA, Battersea) | **Sourcé** |
| 18 | Étape acquise après 3 réussites sur 3 jours différents | Aucune ; la seule règle publiée proche : signal verbal vers 8 réussites sur 10 | **Non sourcé · à valider** |
| 19 | 5 étapes : maison calme → maison animée → dehors calme → dehors animé → 3 lieux | Principe des « 3 D » (distance, durée, distraction), un seul à la fois ; « 3 lieux » non sourcé | **À nuancer** |
| 20 | 3 compétences au plus en même temps. « Bloqué 2 semaines » n'est plus dans l'app | Aucune | **Non sourcé · à valider** |
| 21 | Aucune méthode aversive | AVSAB 2021 ; Ziv 2017 ; Vieira de Castro 2020 ([PMC7743949](https://pmc.ncbi.nlm.nih.gov/articles/PMC7743949)) | **Sourcé** |
| 22 | Peurs : distance, sous le seuil, déclencheur puis friandise | Désensibilisation et contre-conditionnement (sources de praticiens) | **Sourcé** (pas d'études contrôlées) |
| 23 | 13 exercices marqués vérifiés (prénom, touche-main, tapis, relaxation Overall, 1-2-3, *engage-disengage*, rappel ping-pong…) | AKC, McDevitt, Overall, Guide Dogs, Blue Cross, SF SPCA, UC Davis (liens dans `src/content/training.ts`) | **Sourcé** |
| 24 | 8 exercices écrits de mémoire (Cherche !, Petites absences, Visite de courtoisie, Assis-couché au leurre, Attendre à la porte, Quatre pattes au sol, Parcours d'objets, Friandise au loin) | — | **À valider** |
| 25 | « Cherche ! fait baisser le stress » | Duranton & Horowitz 2019 (optimisme, pas stress) | **À nuancer** |
| 26 | Garde-fous (« beaucoup de repos », « 2-3 semaines de décompression ») : **écrits dans le catalogue, plus montrés** | Règle populaire (« 3-3-3 ») | **Non sourcé · à valider** |
| 27 | Socialisation (dans la recherche du projet) : 3 premiers mois principaux, continuer après | AVSAB 2008 ; Appleby et al. 2002 ; Howell, King & Bennett 2015 ([PMC6067676](https://pmc.ncbi.nlm.nih.gov/articles/PMC6067676)) | **Sourcé** ; « 4–6 mois, la fenêtre qui compte le plus » est surinterprété |
| 28 | Durées par étape, « 8 à 12 mois pour tout l'arbre » | Estimations | **Non sourcé** |

Non lus directement : la page du Kennel Club, les pages de Battersea et de l'Anti-Cruelty Society, le texte intégral
de Krontveit 2012 (le résultat sur les escaliers vient de résumés). Aucune citation n'est inventée.

**À décider avec la vétérinaire en priorité** : âge de la castration (la source plaide pour 12 mois ou plus à plus
de 20 kg ; l'app ne donne plus d'âge) ; vermifuge mensuel jusqu'à 6 mois ; rappel vaccinal chiot à 26 semaines ; règle des 5 minutes.

---

## Fiche de validation (à imprimer, 10 minutes)

Relue dans le code le 31 décembre 2026 : elle décrit ce que l'app affiche vraiment aujourd'hui.

**Billy (croisé épagneul × labrador, né le 13 mai 2026) — ce que l'app conseille.** Merci de cocher chaque ligne.

### Santé — pour la vétérinaire

| # | Règle de l'app | OK | À changer | Commentaire |
| --- | --- | --- | --- | --- |
| 1 | Après un vaccin noté, l'app propose un rappel **1 an plus tard**. Elle ne propose pas de rappel chiot vers 6 mois. | ☐ | ☐ | |
| 2 | Rage : « Obligatoire pour voyager à l'étranger. » | ☐ | ☐ | |
| 3 | Vermifuge : tous les **3 mois**, à tout âge (y compris avant 6 mois). | ☐ | ☐ | |
| 4 | Antiparasitaire puces et tiques : tous les **mois**, quel que soit le produit. | ☐ | ☐ | |
| 5 | Stérilisation prévue, sans date : à 6 mois, rappel « Parler de la stérilisation avec son vétérinaire ». L'app ne conseille aucun âge. | ☐ | ☐ | |
| 6 | Pesée **une fois par mois** jusqu'à environ 15 mois. | ☐ | ☐ | |
| 7 | « Chiot » jusqu'à 6 mois, « âgé » dès 8 ans. | ☐ | ☐ | |
| 8 | Avant 1 an, l'app affiche un repère : **5 min par mois d'âge, par sortie, 3 sorties par jour**, « à voir avec son vétérinaire ». | ☐ | ☐ | |
| 9 | Après une grosse balade : « Sorties courtes et au calme. Laissez-le renifler à son rythme. » | ☐ | ☐ | |
| 10 | Si l'on demande conseil à l'app, un chien de 8 ans et plus commence par les **soins** (se laisser manipuler) et le **calme**. | ☐ | ☐ | |

Questions :

1. Pour Billy : faut-il un dernier rappel chiot, puis quel rythme pour CHP, leptospirose et toux du chenil ?
2. Vermifuge et antiparasitaire : quel rythme pour lui (ville, parcs, mange de l'herbe) et quels produits ?
3. Stérilisation : à quel âge, vu son poids adulte probable ? Quelle limite d'exercice jusqu'à la fin de sa croissance
   (escaliers, course, vélo) ?

### Dressage et socialisation — pour l'éducateur

| # | Règle de l'app | OK | À changer | Commentaire |
| --- | --- | --- | --- | --- |
| 11 | Une mission de **3 min**, une fois par jour, à **tout âge** ; repos le dimanche. | ☐ | ☐ | |
| 12 | Repos le lendemain d'un moment noté « Difficile ». | ☐ | ☐ | |
| 13 | « S'il ne mange plus, il est trop stressé : arrêtez et revenez plus facile la prochaine fois. » | ☐ | ☐ | |
| 14 | 5 étapes par compétence, du plus calme au plus animé. Exemple du rappel : autre pièce, malgré un jouet, longe de 10 m au parc vide, malgré un chien au loin, dans 3 parcs. | ☐ | ☐ | |
| 15 | Étape acquise après **3 réussites sur 3 jours différents**. | ☐ | ☐ | |
| 16 | **3 compétences au maximum** en même temps. | ☐ | ☐ | |
| 17 | Peurs : toujours à l'étape en cours, au calme et à distance. | ☐ | ☐ | |
| 18 | Exercices écrits par l'app, à relire : Cherche !, Petites absences, Visite de courtoisie, Assis et couché au leurre, Attendre à la porte, Quatre pattes au sol, Parcours d'objets, Friandise au loin. | ☐ | ☐ | |
| 19 | Protocole de relaxation de K. Overall : l'exercice dit « environ 8 minutes par jour », mais la mission dure 3 min. Le garder, l'adapter ou le retirer ? | ☐ | ☐ | |

Questions :

1. Pour Billy (peur des enfants, des rues étroites, des bruits) : par quelle compétence commencer, à quelle distance ?
2. « 3 réussites sur 3 jours » : trop facile, trop dur, autre critère (8 sur 10) ?
3. Quels exercices de la ligne 18 retireriez-vous ou remplaceriez-vous par les vôtres ?

---

## Idées de jeux (T-147, 29 décembre 2026) — pour l'éducateur

43 jeux courts (`src/content/games.ts`), réécrits avec nos mots à partir des sources ci-dessous. Ils ne valident aucune
étape des compétences. **Aucun n'est encore relu** : l'écran de chaque jeu dit « Jeu à vérifier avec votre éducateur ».
À regarder en priorité : tirer à la corde avec un chiot, « Donne », les pattes et les oreilles, la sonnette, l'aspirateur.
Écarté : les sauts, le « non », guider le chien de force, retirer la gamelle. Reddit, Instagram, LinkedIn et TikTok
refusent la lecture automatique : rien n'en vient.

| Jeu | Moment | Idée tirée de | OK | À changer | Commentaire |
| --- | --- | --- | --- | --- | --- |
| Les gobelets | À la maison | [PDSA](https://www.pdsa.org.uk/what-we-do/blog/how-to-teach-your-dog-the-cup-game) | ☐ | ☐ | |
| Quelle main ? | À la maison | [The Royal Kennel Club](https://thekennelclub.org.uk/dog-training/getting-started-in-dog-training/dog-training-and-games/indoor-games-for-you-and-your-dog-during-winter) | ☐ | ☐ | |
| Cache-cache | À la maison | [Esprit Dog](https://www.espritdog.com/stimulation-mentale-chien/) | ☐ | ☐ | |
| D’une pièce à l’autre | À la maison | [Esprit Dog](https://www.espritdog.com/10-exercices-faciles-a-faire-a-la-maison-pour-stimuler-votre-chien/) | ☐ | ☐ | |
| La chasse au trésor | À la maison | [Blue Cross](https://www.bluecross.org.uk/pet-advice/indoor-games-dogs) | ☐ | ☐ | |
| Le nom de son jouet | À la maison | [Blue Cross](https://www.bluecross.org.uk/pet-advice/indoor-games-dogs) | ☐ | ☐ | |
| Ranger ses jouets | À la maison | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
| Tirer à la corde | À la maison | [American Kennel Club](https://www.akc.org/expert-advice/training/is-tug-of-war-bad-for-dogs/) | ☐ | ☐ | |
| Quatre pattes dans la boîte | À la maison | [American Kennel Club](https://www.akc.org/expert-advice/training/training-games-for-dogs/) | ☐ | ☐ | |
| Le huit entre les jambes | À la maison | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
| Le parcours du salon | À la maison | [PDSA](https://www.pdsa.org.uk/what-we-do/blog/fun-games-for-dogs-at-home) | ☐ | ☐ | |
| On joue, on se pose | À la maison | [American Kennel Club](https://www.akc.org/expert-advice/training/training-games-for-dogs/) | ☐ | ☐ | |
| Le verre d’eau | À la maison | [American Kennel Club](https://www.akc.org/expert-advice/training/training-games-for-dogs/) | ☐ | ☐ | |
| Suis-moi | À la maison | [PDSA](https://www.pdsa.org.uk/what-we-do/blog/fun-games-for-dogs-at-home) | ☐ | ☐ | |
| Le dé des tours | À la maison | [American Kennel Club](https://www.akc.org/expert-advice/training/training-games-for-dogs/) | ☐ | ☐ | |
| La boîte à fouiller | Au calme | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/make-your-own-dig-box) | ☐ | ☐ | |
| Le torchon roulé | Au calme | [PDSA](https://www.pdsa.org.uk/what-we-do/blog/fun-games-for-dogs-at-home) | ☐ | ☐ | |
| Le moule à muffins | Au calme | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
| Les petits paquets | Au calme | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
| Le repas éparpillé | Au calme | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
| La piste | Au calme | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
| Quelque chose à lécher | Au calme | [RSPCA Australie](https://kb.rspca.org.au/categories/companion-animals/dogs/caring-for-my-dog/how-can-i-create-low-cost-diy-enrichment-for-my-cat-or-dog) | ☐ | ☐ | |
| Son poste à la fenêtre | Au calme | [RSPCA Australie](https://kb.rspca.org.au/categories/companion-animals/dogs/caring-for-my-dog/how-can-i-create-low-cost-diy-enrichment-for-my-cat-or-dog) | ☐ | ☐ | |
| La balade du nez | En balade | [Esprit Dog](https://www.espritdog.com/stimulation-mentale-chien/) | ☐ | ☐ | |
| Vite, lentement | En balade | [American Kennel Club](https://www.akc.org/expert-advice/training/dog-training-games-for-walks/) | ☐ | ☐ | |
| Feu rouge, feu vert | En balade | [American Kennel Club](https://www.akc.org/expert-advice/training/dog-training-games-for-walks/) | ☐ | ☐ | |
| Le parcours du promeneur | En balade | [American Kennel Club](https://www.akc.org/expert-advice/training/dog-training-games-for-walks/) | ☐ | ☐ | |
| Un regard, une friandise | En balade | [American Kennel Club](https://www.akc.org/expert-advice/training/dog-training-games-for-walks/) | ☐ | ☐ | |
| Cherche dans l’herbe | En balade | [Cornell, centre Riney pour la santé du chien](https://riney.vet.cornell.edu/member-benefits-health-tips/canine-enrichment-ideas) | ☐ | ☐ | |
| Un endroit nouveau | En balade | [Esprit Dog](https://www.espritdog.com/stimulation-mentale-chien/) | ☐ | ☐ | |
| L’exploration en longe | En balade | [Cornell, centre Riney pour la santé du chien](https://riney.vet.cornell.edu/member-benefits-health-tips/canine-enrichment-ideas) | ☐ | ☐ | |
| La pause sur un banc | En balade | [Esprit Dog](https://www.espritdog.com/comment-concilier-vie-urbaine-et-bien-etre-canin/) | ☐ | ☐ | |
| Les 20 croquettes du jour | Tous les jours | [American Kennel Club](https://www.akc.org/expert-advice/training/training-games-for-dogs/) | ☐ | ☐ | |
| Au calme pendant qu’on mange | Tous les jours | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/training/basics/settle-training) | ☐ | ☐ | |
| La main fermée | Tous les jours | [Susan Garrett](https://susangarrettdogagility.com/2020/04/itsyerchoice-vs-leave-it/) | ☐ | ☐ | |
| « Donne », sans dispute | Tous les jours | [Battersea](https://www.battersea.org.uk/pet-advice/dog-advice/teaching-your-dog-drop-it) | ☐ | ☐ | |
| Pattes, oreilles, brosse | Tous les jours | [Dogs Trust](https://www.dogstrust.org.uk/help-advice/training/how-to-handle-your-dog) | ☐ | ☐ | |
| Le harnais, tout seul dedans | Tous les jours | [Battersea](https://www.battersea.org.uk/pet-advice/dog-advice/training-your-dog-wear-collar-lead-and-harness) | ☐ | ☐ | |
| Stop au bord du trottoir | Tous les jours | [PDSA](https://www.pdsa.org.uk/what-we-do/blog/6-road-safety-tips-for-dog-owners) | ☐ | ☐ | |
| Ding dong, au panier | Tous les jours | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/training/home/visitor-training) | ☐ | ☐ | |
| L’aspirateur, même pas peur | Tous les jours | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/training/home/vacuum-cleaner) | ☐ | ☐ | |
| La voiture qui ne part pas | Tous les jours | [Dogs Trust](https://www.dogstrust.org.uk/help-advice/training/car-travel) | ☐ | ☐ | |
| La rotation des jouets | Tous les jours | [Dogs Trust](https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs) | ☐ | ☐ | |
