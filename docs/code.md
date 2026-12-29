# Comment le code est rangé

La méthode est celle du site Hi I'm Martin (T-150) : **un composant de base, puis ses variantes ; une valeur s'écrit une seule fois,
puis s'appelle par son nom.** Hi I'm Martin est un site HTML, Billy Flair une app React : ici, le composant est un fichier `.tsx`
et les classes viennent de Tailwind et de `src/styles/`.

## Où va quoi

| Dossier | Ce qu'on y trouve |
| --- | --- |
| `src/components/` | Ce qui sert à plusieurs écrans : `Screen`, `Form`, `Rows`, `Sheet`, `Terrain`, `Buttons`… |
| `src/features/<sujet>/` | Les écrans d'un sujet, et ce qui ne sert qu'à eux |
| `src/lib/` | Les calculs, sans affichage, chacun avec son test |
| `src/firebase/` | Lire et écrire les données |
| `src/content/` | Les textes et exercices, les mêmes pour tous |
| `src/styles/` | Les styles, un fichier par sujet, chargés dans l'ordre par `src/index.css` |

## Les styles

| Fichier | Contenu |
| --- | --- |
| `tokens.css` | **Toutes les valeurs** : couleurs, tailles, arrondis, ombres, terrains, marges sûres |
| `layout.css` | `px-page`, `cols` et `col`, `screen-bar`, `dock` |
| `surfaces.css` | `card`, `card-link`, `panel`, `scroll-row` |
| `typography.css` | Les classes de titre, `surtitre`, `eyebrow` |
| `controls.css` | `field`, `btn` et ses variantes, `chip` |
| `base.css` | Le comportement de base des balises, la taille du texte d'iOS |
| `motion.css` | Durées, courbes, apparitions |
| `terrain.css`, `illustrations.css` | « La piste » : le terrain coloré, Billy qui bouge |
| `navigation.css`, `journal.css`, `toast.css`, `opening.css`, `screens.css`, `celebration.css` | Un composant ou un moment chacun |

L'ordre des lignes de `index.css` compte : ne pas le changer.

## La structure d'un écran

```tsx
<Screen>
  <ScreenBar back="Journal" onBack={back} />
  <ScreenBody end="dock">                      {/* la place du bouton fixé en bas */}
    <Terrain>
      <h1 className="title-screen">…</h1>
    </Terrain>
    …
  </ScreenBody>
  <div className="dock md:hidden">…</div>
</Screen>
```

Un onglet passe par `Shell`, un formulaire par `FormScreen`. Les marges et l'espace entre les blocs viennent de ces composants : un
écran ne les réécrit pas.

## Les noms

- Un composant dit ce qu'il est (`ScreenBar`), une variante est une propriété (`end="dock"`, `tone="soin"`) ou une classe
  ajoutée (`btn btn-primary`).
- Une taille de texte : `text-size-small`. Une couleur : `text-muted`, `bg-gold-pale`. Une marge sûre : `pb-safe-10` (zone sûre + 40 px).
- Pas d'abréviation, de numéro de version ni de numéro de ticket dans un nom. Un commentaire peut citer un ticket s'il explique un choix.

## Ajouter quelque chose

1. Chercher si le composant existe dans `src/components/`.
2. S'il existe avec une petite différence, lui ajouter une variante.
3. S'il ne sert qu'à un écran, l'écrire dans le dossier du sujet ; dès qu'un deuxième écran en a besoin, le passer dans `components/`.
4. S'il manque une valeur, l'ajouter dans `tokens.css` avec son usage, et dans `docs/style-guide.html`.

`src/styles/regles.test.ts` le vérifie à chaque `npm test` : une couleur, une taille ou une barre d'écran écrite à la main fait échouer
le test. Exception : les écrans cachés (carte, meute, boutique, direct), à ranger seulement s'ils reviennent, et les dessins SVG.
