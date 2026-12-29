import { dayNumber, type ISODate } from '../lib/dates'

// T-147 : les idées de jeux. Des moments courts, avec ce qu’on a chez soi, à côté du chemin des compétences : y jouer ne
// valide aucune étape. Les idées viennent des sources citées, réécrites avec nos mots. Rien n’est encore relu par
// l’éducateur (T-069) : l’écran d’un jeu le dit.

export type GameMoment = 'maison' | 'calme' | 'balade' | 'quotidien'

export const GAME_MOMENTS: { id: GameMoment; name: string; scene: string }[] = [
  { id: 'maison', name: 'À la maison', scene: 'gobelets' },
  { id: 'calme', name: 'Au calme', scene: 'flair' },
  { id: 'balade', name: 'En balade', scene: 'dehors' },
  { id: 'quotidien', name: 'Tous les jours', scene: 'panier' },
]

export interface Game {
  id: string
  name: string
  moment: GameMoment
  minutes: number
  /** Ce qu’il faut, dans l’ordre où on le prépare. */
  needs: string
  /** En une phrase : à quoi ça sert. */
  why: string
  steps: string[]
  easier: string
  harder: string
  caution?: string
  source: { name: string; url: string }
  scene: string
  /** Demande une préparation ou peut faire du bruit : jamais proposé en « jeu du jour ». */
  onDemand?: boolean
}

const DOGS_TRUST = { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/enrichment-activities-for-dogs' }
const DIG_BOX = { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/dog-advice/life-with-your-dog/enrichment/make-your-own-dig-box' }
const BLUE_CROSS = { name: 'Blue Cross', url: 'https://www.bluecross.org.uk/pet-advice/indoor-games-dogs' }
const ESPRIT_DOG = { name: 'Esprit Dog', url: 'https://www.espritdog.com/stimulation-mentale-chien/' }
const ESPRIT_DOG_HOME = { name: 'Esprit Dog', url: 'https://www.espritdog.com/10-exercices-faciles-a-faire-a-la-maison-pour-stimuler-votre-chien/' }
const ESPRIT_DOG_TOWN = { name: 'Esprit Dog', url: 'https://www.espritdog.com/comment-concilier-vie-urbaine-et-bien-etre-canin/' }
const AKC_WALK = { name: 'American Kennel Club', url: 'https://www.akc.org/expert-advice/training/dog-training-games-for-walks/' }
const AKC_GAMES = { name: 'American Kennel Club', url: 'https://www.akc.org/expert-advice/training/training-games-for-dogs/' }
const PDSA_GAMES = { name: 'PDSA', url: 'https://www.pdsa.org.uk/what-we-do/blog/fun-games-for-dogs-at-home' }
const RSPCA = { name: 'RSPCA Australie', url: 'https://kb.rspca.org.au/categories/companion-animals/dogs/caring-for-my-dog/how-can-i-create-low-cost-diy-enrichment-for-my-cat-or-dog' }

export const GAMES: Game[] = [
  // ——— À la maison ———
  {
    id: 'gobelets', name: 'Les gobelets', moment: 'maison', minutes: 5, scene: 'gobelets', source: { name: 'PDSA', url: 'https://www.pdsa.org.uk/what-we-do/blog/how-to-teach-your-dog-the-cup-game' },
    needs: '3 gobelets en plastique et des friandises',
    why: 'Il réfléchit et se sert de son nez pour choisir.',
    steps: ['Posez une friandise au sol, sous un seul gobelet. Laissez-le regarder.', 'Dès qu’il touche le gobelet du nez, soulevez-le : la friandise est à lui.', 'Ajoutez un deuxième gobelet vide, puis un troisième.', 'S’il se trompe, montrez-lui la friandise et recommencez.'],
    easier: 'Un seul gobelet, un peu penché pour laisser passer l’odeur.', harder: 'Faites glisser doucement les gobelets avant qu’il choisisse.',
    caution: 'Pas de verre, et rangez les gobelets s’il les mord.',
  },
  {
    id: 'quelle-main', name: 'Quelle main ?', moment: 'maison', minutes: 3, scene: 'touche', source: { name: 'The Royal Kennel Club', url: 'https://thekennelclub.org.uk/dog-training/getting-started-in-dog-training/dog-training-and-games/indoor-games-for-you-and-your-dog-during-winter' },
    needs: 'Des friandises qui sentent bon',
    why: 'Le jeu le plus simple : il sent, il choisit, il gagne.',
    steps: ['Cachez une friandise dans une main et fermez les deux poings.', 'Présentez vos deux poings à hauteur de son nez.', 'Quand il s’arrête sur la bonne main, ouvrez-la.', 'S’il choisit l’autre, montrez qu’elle est vide et recommencez.'],
    easier: 'Laissez dépasser un petit bout de friandise.', harder: 'Attendez qu’il garde le nez sur la main deux secondes.',
  },
  {
    id: 'cache-cache', name: 'Cache-cache', moment: 'maison', minutes: 5, scene: 'rappel', source: ESPRIT_DOG,
    needs: 'Une autre personne et des friandises',
    why: 'Vous retrouver devient une fête, et ça aide aussi le rappel.',
    steps: ['L’autre personne reste avec lui pendant que vous partez vous cacher, tout près.', 'Appelez-le une fois, d’une voix joyeuse.', 'Quand il vous trouve, faites-lui la fête et donnez une friandise.', 'Échangez les rôles, puis arrêtez après 4 ou 5 parties.'],
    easier: 'Cachez-vous à moitié, derrière une porte ouverte.', harder: 'Changez de pièce et restez silencieux.',
    caution: 'Ne disparaissez jamais par surprise, surtout avec un chiot : il doit savoir que c’est un jeu.',
  },
  {
    id: 'viens-me-voir', name: 'D’une pièce à l’autre', moment: 'maison', minutes: 3, scene: 'ping-pong', source: ESPRIT_DOG_HOME,
    needs: 'Des friandises',
    why: 'Il apprend à venir même quand il ne vous voit pas.',
    steps: ['Pendant qu’il est occupé à autre chose, allez dans la pièce d’à côté.', 'Appelez-le une seule fois, d’une voix gaie.', 'Quand il arrive, donnez deux ou trois friandises de suite.', 'Laissez-le repartir et recommencez deux fois.'],
    easier: 'Restez dans la même pièce, à quelques pas.', harder: 'Allez dans la pièce la plus éloignée.',
    caution: 'S’il ne vient pas, ne répétez pas : allez vers lui et essayez de moins loin.',
  },
  {
    id: 'chasse-au-tresor', name: 'La chasse au trésor', moment: 'maison', minutes: 5, scene: 'flair', source: BLUE_CROSS,
    needs: 'Une dizaine de petites friandises',
    why: 'Chercher avec le nez l’occupe vraiment, même un jour de pluie.',
    steps: ['Faites-le attendre dans une autre pièce.', 'Posez les friandises au sol, bien visibles, dans un coin de la pièce.', 'Ouvrez la porte et dites « Cherche ! ».', 'Laissez-le chercher seul. Aidez-le du doigt seulement s’il abandonne.'],
    easier: 'Cachez les friandises devant lui.', harder: 'Derrière un pied de chaise, sous le bord d’un tapis, un peu en hauteur.',
    caution: 'Comptez les friandises et ramassez celles qu’il a oubliées.',
  },
  {
    id: 'nom-du-jouet', name: 'Le nom de son jouet', moment: 'maison', minutes: 5, scene: 'lache', source: BLUE_CROSS,
    needs: 'Son jouet préféré, un autre objet et des friandises',
    why: 'Il apprend un mot, et vous jouez ensemble.',
    steps: ['Montrez le jouet et dites son nom, toujours le même : « Balle ».', 'Quand il le touche ou le prend, récompensez.', 'Posez le jouet au sol, dites son nom, récompensez quand il y va.', 'Ajoutez un objet moins drôle à côté et recommencez.'],
    easier: 'Gardez le jouet dans la main.', harder: 'Apprenez-lui un deuxième nom, quand le premier est sûr.',
  },
  {
    id: 'ranger-les-jouets', name: 'Ranger ses jouets', moment: 'maison', minutes: 5, scene: 'lache', source: DOGS_TRUST,
    needs: 'Une grande boîte basse, ses jouets et des friandises',
    why: 'Un tour utile, qui l’occupe et vous fait rire.',
    steps: ['Mettez-vous devant la boîte, un jouet à la main. Il le prend.', 'Tenez une friandise au-dessus de la boîte : il ouvre la gueule, le jouet tombe dedans.', 'Donnez la friandise tout de suite.', 'Après plusieurs réussites, dites « Range » juste avant.'],
    easier: 'Récompensez dès que le jouet tombe près de la boîte.', harder: 'Éloignez le jouet de quelques pas.',
    caution: 'Pour ce tour, il doit déjà savoir lâcher. Sinon, commencez par « Donne ».',
  },
  {
    id: 'tirer-corde', name: 'Tirer à la corde', moment: 'maison', minutes: 3, scene: 'lache', source: { name: 'American Kennel Club', url: 'https://www.akc.org/expert-advice/training/is-tug-of-war-bad-for-dogs/' },
    needs: 'Une corde ou un jouet long et souple',
    why: 'Il se dépense et apprend à s’arrêter au milieu du jeu.',
    steps: ['Dites « Prends » et laissez-le attraper son bout.', 'Tirez doucement, 10 à 15 secondes, au ras du sol.', 'Arrêtez de bouger et dites « Donne » : échangez contre une friandise.', 'Recommencez 2 ou 3 fois, puis rangez la corde.'],
    easier: 'Tenez la corde sans tirer : c’est lui qui joue.', harder: 'Demandez un assis avant de relancer.',
    caution: 'Très doucement avec un chiot, qui change de dents. Ne tirez jamais vers le haut. Si ses dents touchent votre main, le jeu s’arrête, calmement.',
  },
  {
    id: 'dans-la-boite', name: 'Quatre pattes dans la boîte', moment: 'maison', minutes: 5, scene: 'parcours', source: AKC_GAMES,
    needs: 'Un carton bas, sans agrafes ni ruban adhésif, et des friandises',
    why: 'Il prend confiance en essayant par lui-même.',
    steps: ['Posez le carton au sol et attendez, sans rien dire.', 'Récompensez chaque curiosité : un regard, un nez, une patte.', 'Attendez ensuite un peu plus : deux pattes, puis quatre.', 'Terminez dès qu’il y entre content.'],
    easier: 'Aplatissez les bords : il marche simplement dessus.', harder: 'Prenez un carton un peu plus petit.',
    caution: 'Ne le poussez pas et ne le portez pas dedans. S’il hésite, c’est déjà bien pour aujourd’hui.',
  },
  {
    id: 'le-huit', name: 'Le huit entre les jambes', moment: 'maison', minutes: 3, scene: 'tourne', source: DOGS_TRUST,
    needs: 'Des friandises',
    why: 'Il bouge en douceur et suit votre main.',
    steps: ['Debout, écartez les jambes. Tenez une friandise dans chaque main.', 'Guidez-le entre vos jambes avec la première main.', 'Récompensez, puis faites-le revenir de l’autre côté avec la deuxième.', 'Enchaînez les deux côtés : il dessine un huit.'],
    easier: 'Un seul passage, puis une friandise.', harder: 'Montrez le chemin avec la main vide.',
    caution: 'Sur un sol qui ne glisse pas. Évitez ce jeu avec un très grand chien ou s’il a mal quelque part.',
  },
  {
    id: 'parcours-du-salon', name: 'Le parcours du salon', moment: 'maison', minutes: 10, scene: 'parcours', source: PDSA_GAMES,
    needs: 'Des coussins, deux chaises, un drap ou un grand carton ouvert',
    why: 'Il découvre des sols et des passages nouveaux, sans se presser.',
    steps: ['Installez 3 obstacles : un coussin à traverser, deux chaises à contourner, un tunnel.', 'Guidez-le de l’un à l’autre avec une friandise, au pas.', 'Récompensez à chaque obstacle.', 'Refaites le tour une ou deux fois, puis changez l’ordre.'],
    easier: 'Un seul obstacle, posé à plat.', harder: 'Ajoutez un assis entre deux obstacles.',
    caution: 'Pas de saut. S’il ne veut pas entrer dans le tunnel, passez à côté.',
  },
  {
    id: 'joue-assis', name: 'On joue, on se pose', moment: 'maison', minutes: 3, scene: 'assis', source: AKC_GAMES,
    needs: 'Un jouet et des friandises',
    why: 'Il apprend à redescendre quand il est excité.',
    steps: ['Jouez avec lui, doucement, une dizaine de secondes.', 'Arrêtez de bouger et demandez « Assis ».', 'Dès qu’il est assis, récompensez.', 'Relancez le jeu : c’est sa deuxième récompense.'],
    easier: 'Jouez plus calmement, moins longtemps.', harder: 'Jouez un peu plus fort avant de demander l’assis.',
  },
  {
    id: 'verre-deau', name: 'Le verre d’eau', moment: 'maison', minutes: 5, scene: 'laisse', source: AKC_GAMES,
    needs: 'Sa laisse, un gobelet en plastique rempli d’eau et des friandises',
    why: 'Un défi pour vous deux : marcher sans tirer, sans rien renverser.',
    steps: ['Dans une pièce dégagée, prenez la laisse d’une main et le gobelet de l’autre.', 'Faites quelques pas quand la laisse est détendue.', 'Si elle se tend, arrêtez-vous et attendez qu’elle se relâche.', 'Récompensez-le près de votre jambe. Combien de pas avant la première goutte ?'],
    easier: 'Remplissez le gobelet à moitié.', harder: 'Contournez une chaise.',
  },
  {
    id: 'suis-moi', name: 'Suis-moi', moment: 'maison', minutes: 3, scene: 'pied', source: PDSA_GAMES,
    needs: 'Des friandises',
    why: 'Rester près de vous devient un jeu.',
    steps: ['Sans laisse, marchez dans la pièce en l’encourageant.', 'Donnez une friandise quand il arrive près de votre jambe.', 'Changez de direction, puis récompensez-le quand il vous rejoint.', 'Arrêtez-vous de temps en temps : s’il s’arrête aussi, bravo.'],
    easier: 'Marchez lentement, en ligne droite.', harder: 'Changez de pièce ou d’allure.',
  },
  {
    id: 'le-de', name: 'Le dé des tours', moment: 'maison', minutes: 5, scene: 'patte', source: AKC_GAMES,
    needs: 'Un dé, une feuille et des friandises',
    why: 'Il revoit ce qu’il sait déjà, et les enfants adorent lancer le dé.',
    steps: ['Écrivez 6 choses qu’il sait faire : assis, couché, donner la patte, toucher la main…', 'Lancez le dé, loin de lui.', 'Demandez-lui le tour du numéro, puis récompensez.', 'Arrêtez au bout de 6 lancers.'],
    easier: 'Écrivez seulement 2 ou 3 tours et répétez-les.', harder: 'Lancez deux fois et enchaînez les deux tours.',
    caution: 'Gardez le dé hors de sa portée. Un adulte reste toujours là quand un enfant joue avec lui.',
  },

  // ——— Au calme ———
  {
    id: 'boite-a-fouiller', name: 'La boîte à fouiller', moment: 'calme', minutes: 10, scene: 'flair', source: DIG_BOX,
    needs: 'Un carton, du papier froissé et une poignée de croquettes',
    why: 'Il fouille, il creuse, et rien n’est abîmé chez vous.',
    steps: ['Retirez les agrafes et le ruban adhésif du carton.', 'Remplissez-le à moitié de papier froissé et glissez-y les croquettes.', 'Posez la boîte au sol et laissez-le fouiller à son rythme.', 'Rangez tout quand il a fini.'],
    easier: 'Peu de papier, et des croquettes sur le dessus.', harder: 'Plus de papier, et un jouet au fond.',
    caution: 'Restez à côté. S’il mange le papier, remplacez-le par des morceaux de tissu trop grands pour être avalés.',
  },
  {
    id: 'torchon-roule', name: 'Le torchon roulé', moment: 'calme', minutes: 5, scene: 'flair', source: PDSA_GAMES,
    needs: 'Un torchon ou une serviette et des croquettes',
    why: 'Prêt en 30 secondes, et il cherche tranquillement.',
    steps: ['Étalez le torchon et posez les croquettes dessus.', 'Roulez-le sans serrer.', 'Posez-le au sol et laissez-le dérouler avec le nez.', 'Reprenez le torchon quand il a tout trouvé.'],
    easier: 'Pliez le torchon en deux, sans le rouler.', harder: 'Roulez un peu plus serré.',
    caution: 'Reprenez le torchon s’il le mâche, en échange d’une friandise.',
  },
  {
    id: 'moule-a-muffins', name: 'Le moule à muffins', moment: 'calme', minutes: 5, scene: 'gobelets', source: DOGS_TRUST, onDemand: true,
    needs: 'Un moule à muffins, des balles et des croquettes',
    why: 'Il soulève, il pousse, il trouve : un casse-tête sans rien acheter.',
    steps: ['Mettez une croquette dans quelques trous du moule.', 'Laissez-le les manger, pour comprendre.', 'Remettez des croquettes et posez une balle sur chaque trou.', 'Laissez-le trouver comment pousser les balles.'],
    easier: 'Une balle seulement, les autres trous ouverts.', harder: 'Une balle partout, des croquettes à quelques endroits.',
    caution: 'Des balles trop grosses pour être avalées. Posez le moule sur un tapis : le bruit peut le surprendre.',
  },
  {
    id: 'petits-paquets', name: 'Les petits paquets', moment: 'calme', minutes: 5, scene: 'flair', source: DOGS_TRUST,
    needs: 'Du papier journal ou du papier kraft et des croquettes',
    why: 'Déchirer lui fait du bien, et ici il en a le droit.',
    steps: ['Posez quelques croquettes sur une feuille.', 'Refermez-la en papillote, sans colle ni ruban.', 'Donnez-lui le paquet et laissez-le l’ouvrir.', 'Ramassez les morceaux ensemble : une croquette contre un bout de papier.'],
    easier: 'Laissez le paquet entrouvert.', harder: 'Cachez deux paquets dans la pièce.',
    caution: 'Restez avec lui. S’il avale le papier, choisissez un autre jeu.',
  },
  {
    id: 'repas-eparpille', name: 'Le repas éparpillé', moment: 'calme', minutes: 10, scene: 'flair', source: DOGS_TRUST,
    needs: 'Une partie de son repas',
    why: 'Il mange lentement et se sert de son nez.',
    steps: ['Prenez une poignée de croquettes dans sa ration.', 'Éparpillez-les dans l’herbe du jardin ou sur un tapis.', 'Dites « Cherche ! » et laissez-le faire.', 'Donnez le reste dans sa gamelle.'],
    easier: 'Sur un sol lisse, bien visible.', harder: 'Sur une surface plus grande.',
    caution: 'S’il y a un autre chien à la maison, séparez-les.',
  },
  {
    id: 'piste-de-friandises', name: 'La piste', moment: 'calme', minutes: 5, scene: 'flair', source: DOGS_TRUST,
    needs: 'Une dizaine de petites friandises et un jouet',
    why: 'Il suit une odeur, comme un vrai pisteur.',
    steps: ['Sans qu’il regarde, posez une friandise tous les deux pas.', 'Terminez la piste par son jouet ou une grosse friandise.', 'Amenez-le au départ et montrez la première.', 'Suivez-le sans parler : c’est lui qui guide.'],
    easier: 'Une ligne droite, avec des friandises plus serrées.', harder: 'Ajoutez un virage, puis espacez les friandises.',
  },
  {
    id: 'a-lecher', name: 'Quelque chose à lécher', moment: 'calme', minutes: 10, scene: 'macher-froid', source: RSPCA,
    needs: 'Un jouet creux en caoutchouc, ses croquettes et de l’eau',
    why: 'Lécher et mâcher l’aident à se poser.',
    steps: ['Faites tremper des croquettes de sa ration dans un peu d’eau.', 'Remplissez le jouet, sans tasser.', 'Donnez-le sur son tapis, dans un endroit tranquille.', 'Laissez-le finir sans le déranger.'],
    easier: 'Un remplissage mou, donné tout de suite.', harder: 'Passez le jouet au congélateur quelques heures avant.',
    caution: 'Un jouet solide et à sa taille. Gardez un œil sur lui.',
  },
  {
    id: 'poste-a-la-fenetre', name: 'Son poste à la fenêtre', moment: 'calme', minutes: 10, scene: 'couche', source: RSPCA,
    needs: 'Une couverture et une fenêtre fermée',
    why: 'Regarder et sentir, c’est aussi une activité.',
    steps: ['Posez sa couverture devant une fenêtre fermée, un peu en retrait.', 'Installez-vous à côté de lui.', 'Quand il regarde dehors sans aboyer, donnez une friandise.', 'Repartez ensemble après quelques minutes.'],
    easier: 'Choisissez une heure où la rue est vide.', harder: 'Restez un peu plus longtemps.',
    caution: 'S’il aboie ou s’inquiète, éloignez-vous de la fenêtre : ce jeu n’est pas pour lui en ce moment.',
  },

  // ——— En balade ———
  {
    id: 'balade-du-nez', name: 'La balade du nez', moment: 'balade', minutes: 15, scene: 'flair', source: ESPRIT_DOG,
    needs: 'Une laisse assez longue',
    why: 'Pour une fois, c’est lui qui choisit où aller.',
    steps: ['Choisissez un endroit calme, avec de l’herbe.', 'Laissez la laisse détendue et suivez-le.', 'Quand il renifle, attendez qu’il ait fini.', 'Ne demandez rien : ni assis, ni pied.'],
    easier: 'Cinq minutes au milieu d’une balade habituelle.', harder: 'Une balade entière à son rythme.',
  },
  {
    id: 'changer-dallure', name: 'Vite, lentement', moment: 'balade', minutes: 3, scene: 'laisse', source: AKC_WALK,
    needs: 'Sa laisse et des friandises',
    why: 'Il fait attention à vous sans que vous l’appeliez.',
    steps: ['Marchez normalement, laisse détendue.', 'Ralentissez beaucoup. S’il ralentit aussi, récompensez.', 'Accélérez quelques pas, puis récompensez encore.', 'Mélangez : lent, normal, rapide.'],
    easier: 'Seulement normal et lent.', harder: 'Ajoutez un arrêt surprise.',
  },
  {
    id: 'feu-rouge', name: 'Feu rouge, feu vert', moment: 'balade', minutes: 3, scene: 'stop', source: AKC_WALK,
    needs: 'Sa laisse et des friandises',
    why: 'S’arrêter ensemble devient un réflexe.',
    steps: ['Marchez dans un endroit calme, loin de la route.', 'Dites « Stop » et arrêtez-vous.', 'Quand il s’arrête aussi, récompensez.', 'Dites « On y va » et repartez.'],
    easier: 'Ralentissez avant de vous arrêter.', harder: 'Attendez trois secondes avant de repartir.',
  },
  {
    id: 'parcours-de-ville', name: 'Le parcours du promeneur', moment: 'balade', minutes: 5, scene: 'parcours', source: AKC_WALK,
    needs: 'Ce que vous trouvez en chemin et des friandises',
    why: 'Il apprend à bien placer ses pattes, et il prend confiance.',
    steps: ['Repérez un objet bas et stable : une souche, une bordure, un petit muret.', 'Invitez-le à poser les pattes avant dessus, avec une friandise.', 'Faites le tour d’un arbre, puis passez entre deux poteaux.', 'Récompensez chaque essai.'],
    easier: 'Tournez simplement autour d’un arbre.', harder: 'Demandez-lui de monter les quatre pattes, puis d’attendre.',
    caution: 'Rien de haut, de glissant ou qui bouge. Pas de saut avec un chiot.',
  },
  {
    id: 'regarde-moi', name: 'Un regard, une friandise', moment: 'balade', minutes: 3, scene: 'regard', source: AKC_WALK,
    needs: 'Des friandises dans la poche',
    why: 'Il pense à vous, même dehors.',
    steps: ['Dans un endroit calme, marchez sans rien demander.', 'Dès qu’il vous regarde de lui-même, dites « Oui ! » et récompensez.', 'Reprenez la marche.', 'Comptez ses regards : combien en trois minutes ?'],
    easier: 'Commencez devant la maison.', harder: 'Essayez dans un parc un peu plus animé.',
  },
  {
    id: 'cherche-dans-lherbe', name: 'Cherche dans l’herbe', moment: 'balade', minutes: 3, scene: 'flair', source: { name: 'Cornell, centre Riney pour la santé du chien', url: 'https://riney.vet.cornell.edu/member-benefits-health-tips/canine-enrichment-ideas' },
    needs: 'Une poignée de friandises',
    why: 'Une petite pause qui l’aide à souffler pendant la balade.',
    steps: ['Trouvez un coin d’herbe propre, loin des passages.', 'Jetez quelques friandises devant lui en disant « Cherche ! ».', 'Laissez-le toutes les trouver.', 'Repartez tranquillement.'],
    easier: 'Dans l’herbe courte, juste devant lui.', harder: 'Dans l’herbe plus haute, sur un cercle plus large.',
    caution: 'Évitez les endroits où il peut trouver des déchets.',
  },
  {
    id: 'nouvel-endroit', name: 'Un endroit nouveau', moment: 'balade', minutes: 15, scene: 'dehors', source: ESPRIT_DOG,
    needs: 'Sa laisse, de l’eau et des friandises',
    why: 'De nouvelles odeurs l’occupent plus que le tour habituel.',
    steps: ['Choisissez un lieu calme où il n’est jamais allé, même tout près.', 'À l’arrivée, restez une minute sur place et laissez-le regarder.', 'Avancez à son rythme.', 'Repartez pendant que tout va bien.'],
    easier: 'Faites votre tour habituel dans l’autre sens.', harder: 'Un lieu avec un sol nouveau : sable, forêt, gravier.',
    caution: 'S’il se fige ou veut partir, faites demi-tour sans insister.',
  },
  {
    id: 'exploration-en-longe', name: 'L’exploration en longe', moment: 'balade', minutes: 15, scene: 'laisse', source: { name: 'Cornell, centre Riney pour la santé du chien', url: 'https://riney.vet.cornell.edu/member-benefits-health-tips/canine-enrichment-ideas' },
    needs: 'Un harnais et une longe de 5 à 10 mètres',
    why: 'Plus de liberté, sans risque de le perdre.',
    steps: ['Dans un grand espace dégagé, attachez la longe au harnais.', 'Laissez-le explorer et suivez-le.', 'De temps en temps, appelez-le une fois.', 'Quand il vient, récompensez et laissez-le repartir.'],
    easier: 'Gardez 3 mètres de longe.', harder: 'Appelez-le pendant qu’il renifle quelque chose de peu intéressant.',
    caution: 'Jamais de longe attachée au collier ni enroulée autour de la main. Vérifiez que l’endroit l’autorise.',
  },
  {
    id: 'pause-sur-un-banc', name: 'La pause sur un banc', moment: 'balade', minutes: 5, scene: 'couche', source: ESPRIT_DOG_TOWN,
    needs: 'Un banc loin du passage et des friandises',
    why: 'Il apprend que dehors, on peut aussi ne rien faire.',
    steps: ['Asseyez-vous et laissez-lui un peu de laisse.', 'Ne demandez rien et laissez-le regarder.', 'Quand quelqu’un passe au loin et qu’il reste tranquille, récompensez.', 'Repartez avant qu’il s’impatiente.'],
    easier: 'Une minute, dans un lieu vide.', harder: 'Restez quelques minutes de plus.',
    caution: 'S’il se tend ou aboie, éloignez-vous : il était trop près.',
  },

  // ——— Tous les jours ———
  {
    id: 'vingt-croquettes', name: 'Les 20 croquettes du jour', moment: 'quotidien', minutes: 2, scene: 'assis', source: AKC_GAMES,
    needs: '20 croquettes de sa ration, dans une petite boîte',
    why: 'Vous remarquez tout ce qu’il fait déjà bien.',
    steps: ['Le matin, mettez 20 croquettes dans la boîte.', 'Dans la journée, donnez-en une chaque fois qu’il fait bien sans qu’on lui demande.', 'Il attend à la porte, il se couche, il reste calme : ça compte.', 'Le soir, la boîte est vide ?'],
    easier: 'Commencez avec 10 croquettes.', harder: 'Gardez-les pour les moments les plus difficiles.',
  },
  {
    id: 'au-calme-pendant-le-repas', name: 'Au calme pendant qu’on mange', moment: 'quotidien', minutes: 5, scene: 'panier', source: { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/dog-advice/training/basics/settle-training' },
    needs: 'Son tapis et des petites friandises',
    why: 'Il apprend à se poser pendant que vous faites autre chose.',
    steps: ['Posez son tapis près de vous, d’abord en dehors des repas.', 'Quand il est dessus, laissez tomber une friandise sur le tapis, sans parler.', 'Attendez de plus en plus longtemps entre deux friandises.', 'Essayez ensuite pendant un café, puis un repas.'],
    easier: 'Une friandise toutes les deux secondes.', harder: 'Levez-vous, faites deux pas et revenez.',
    caution: 'S’il se lève, ne dites rien : attendez qu’il revienne.',
  },
  {
    id: 'la-main-fermee', name: 'La main fermée', moment: 'quotidien', minutes: 3, scene: 'pas-toucher', source: { name: 'Susan Garrett', url: 'https://susangarrettdogagility.com/2020/04/itsyerchoice-vs-leave-it/' },
    needs: 'Quelques friandises',
    why: 'Il découvre tout seul qu’attendre fait gagner.',
    steps: ['Tenez des friandises dans votre main fermée, devant lui.', 'Il lèche, il pousse : ne dites rien et ne bougez pas.', 'Dès qu’il recule le nez, ouvrez la main.', 'S’il attend encore, donnez-lui une friandise de l’autre main. S’il avance, refermez.'],
    easier: 'Récompensez la moindre pause.', harder: 'Posez une friandise au sol, votre main prête à la couvrir.',
  },
  {
    id: 'donne', name: '« Donne », sans dispute', moment: 'quotidien', minutes: 3, scene: 'lache', source: { name: 'Battersea', url: 'https://www.battersea.org.uk/pet-advice/dog-advice/teaching-your-dog-drop-it' },
    needs: 'Un jouet pas trop important et de bonnes friandises',
    why: 'Le jour où il attrape quelque chose d’interdit, il saura lâcher.',
    steps: ['Sans jouet, dites « Donne » et posez une friandise au sol. Recommencez 10 fois.', 'Donnez-lui ensuite un jouet qu’il aime un peu.', 'Dites « Donne » et posez la friandise : il lâche pour la manger.', 'Rendez-lui le jouet. Donner ne lui fait rien perdre.'],
    easier: 'Prenez un jouet moins intéressant.', harder: 'Essayez avec son jouet préféré.',
    caution: 'Ne courez pas après lui et n’ouvrez pas sa gueule de force. S’il grogne ou se fige, arrêtez et parlez-en à un éducateur.',
  },
  {
    id: 'pattes-et-oreilles', name: 'Pattes, oreilles, brosse', moment: 'quotidien', minutes: 3, scene: 'manipulations', source: { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/help-advice/training/how-to-handle-your-dog' },
    needs: 'Une brosse douce et des friandises',
    why: 'Le jour des soins ou du retour sous la pluie, tout est plus simple.',
    steps: ['Choisissez un moment où il est détendu.', 'Caressez un endroit qu’il aime, puis donnez une friandise.', 'Touchez une patte une seconde, friandise. Puis une oreille, friandise.', 'Posez la brosse sur son dos, friandise, et arrêtez là.'],
    easier: 'Restez sur les endroits qu’il aime.', harder: 'Essuyez une patte avec une serviette.',
    caution: 'Il doit pouvoir partir. S’il retire sa patte ou détourne la tête, revenez à plus facile. Une réaction nouvelle peut être une douleur : voyez votre vétérinaire.',
  },
  {
    id: 'harnais', name: 'Le harnais, tout seul dedans', moment: 'quotidien', minutes: 3, scene: 'manipulations', source: { name: 'Battersea', url: 'https://www.battersea.org.uk/pet-advice/dog-advice/training-your-dog-wear-collar-lead-and-harness' },
    needs: 'Son harnais et des friandises',
    why: 'Se préparer à sortir devient un bon moment.',
    steps: ['Posez le harnais au sol, avec des friandises autour.', 'Tenez l’ouverture et présentez une friandise de l’autre côté.', 'Il passe la tête lui-même : récompensez, puis retirez.', 'Un autre jour, fermez une attache et récompensez après le clic.'],
    easier: 'Récompensez-le dès qu’il sent le harnais.', harder: 'Attachez tout, une friandise, et partez en balade.',
    caution: 'N’enfilez pas le harnais de force. S’il l’évite toujours, essayez un autre modèle.',
  },
  {
    id: 'stop-au-trottoir', name: 'Stop au bord du trottoir', moment: 'quotidien', minutes: 2, scene: 'traverse', source: { name: 'PDSA', url: 'https://www.pdsa.org.uk/what-we-do/blog/6-road-safety-tips-for-dog-owners' },
    needs: 'Sa laisse et des friandises',
    why: 'À chaque sortie, la même habitude : on s’arrête avant la route.',
    steps: ['Arrivez au bord du trottoir, lui tout près de vous.', 'Arrêtez-vous à chaque fois. Demandez « Assis » et récompensez.', 'Regardez la route pendant qu’il attend.', 'Dites « On y va » et traversez au pas.'],
    easier: 'Entraînez-vous devant une rue sans voitures.', harder: 'Attendez quelques secondes de plus avant de partir.',
    caution: 'Toujours en laisse, laisse courte. Ce jeu ne remplace jamais la laisse près d’une route.',
  },
  {
    id: 'sonnette', name: 'Ding dong, au panier', moment: 'quotidien', minutes: 5, scene: 'panier', source: { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/dog-advice/training/home/visitor-training' }, onDemand: true,
    needs: 'Son panier et des friandises',
    why: 'La sonnette veut dire « panier », pas « panique ».',
    steps: ['Tapez tout doucement sur un meuble, puis jetez une friandise dans son panier.', 'Recommencez jusqu’à ce qu’il y aille dès le bruit.', 'Tapez ensuite un peu plus fort, puis à la porte.', 'Terminez avec la vraie sonnette, aidé d’une autre personne.'],
    easier: 'Un bruit à peine audible.', harder: 'Un ami sonne et attend dehors.',
    caution: 'S’il aboie ou sursaute, le bruit était trop fort : revenez à l’étape d’avant.',
  },
  {
    id: 'aspirateur', name: 'L’aspirateur, même pas peur', moment: 'quotidien', minutes: 5, scene: 'bruits', source: { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/dog-advice/training/home/vacuum-cleaner' }, onDemand: true,
    needs: 'L’aspirateur, son tapis, des friandises et une autre personne',
    why: 'Le ménage ne le met plus en alerte.',
    steps: ['Laissez l’aspirateur éteint dans un coin. Friandises sur son tapis, à distance.', 'Un autre jour, l’autre personne le fait bouger, toujours éteint.', 'Puis allumez-le dans une autre pièce, quelques secondes.', 'Avancez d’une étape seulement quand il reste détendu.'],
    easier: 'Plus loin, et moins longtemps.', harder: 'Passez l’aspirateur pendant qu’il mâche sur son tapis.',
    caution: 'Laissez-lui toujours la place de s’éloigner. Ne poussez jamais l’aspirateur vers lui, même pour rire.',
  },
  {
    id: 'voiture', name: 'La voiture qui ne part pas', moment: 'quotidien', minutes: 5, scene: 'voiture', source: { name: 'Dogs Trust', url: 'https://www.dogstrust.org.uk/help-advice/training/car-travel' }, onDemand: true,
    needs: 'La voiture garée au calme, sa couverture et des friandises',
    why: 'Monter en voiture ne veut plus toujours dire partir.',
    steps: ['Portes ouvertes, moteur éteint : récompensez-le près de la voiture.', 'Invitez-le à monter sur sa couverture, une friandise, et ressortez.', 'Restez ensuite une minute dedans, avec lui.', 'Un autre jour, démarrez le moteur, récompensez, puis coupez.'],
    easier: 'Restez à côté de la voiture.', harder: 'Un trajet de deux minutes vers un endroit agréable.',
    caution: 'En route, il est toujours attaché ou en caisse. Ne le laissez jamais seul dans la voiture, même un instant.',
  },
  {
    id: 'rotation-des-jouets', name: 'La rotation des jouets', moment: 'quotidien', minutes: 2, scene: 'macher', source: DOGS_TRUST,
    needs: 'Ses jouets et une boîte',
    why: 'Un jouet oublié redevient un jouet neuf.',
    steps: ['Gardez 2 ou 3 jouets sortis et rangez les autres.', 'Chaque semaine, échangez-les.', 'Regardez lesquels il choisit en premier.', 'Jetez ceux qui sont abîmés.'],
    easier: 'Changez un seul jouet.', harder: 'Cachez le jouet qui revient et faites-le chercher.',
  },
]

export const gameById = (id: string) => GAMES.find((g) => g.id === id)
export const gamesOf = (moment: GameMoment) => GAMES.filter((g) => g.moment === moment)

/** Le jeu du jour, le même sur tous les appareils. Un jour de repos ou après un moment difficile : un jeu au calme. */
export function gameOfDay(today: ISODate, calm = false): Game {
  const pool = GAMES.filter((g) => !g.onDemand && (!calm || g.moment === 'calme'))
  // Un pas de 11 : deux jours de suite ne tombent pas sur la même famille.
  return pool[(((dayNumber(today) * 11) % pool.length) + pool.length) % pool.length]!
}
