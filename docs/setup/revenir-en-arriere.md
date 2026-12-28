# Revenir à la version d’avant la version 1 (T-136)

La version 1 est arrivée sur `main` par un seul commit de fusion, le 28 décembre 2026. La version d’avant est `65324d0`.

```bash
git checkout main && git pull
git log --merges --oneline --grep "T-136" -1   # le commit de fusion
git revert -m 1 <commit de fusion>
git push                                        # GitHub remet l’ancienne version en ligne
```

Les données ne bougent pas : la version 1 ne convertit et n’efface rien dans Firestore. Elle ajoute un seul champ, facultatif,
`walks/{date}.feelings` (« Comment c’était ? » d’une sortie), que l’ancienne version ne lit pas.

Pour remontrer seulement la carte et les balades, sans revenir en arrière : `VITE_CARTE=1` au moment du build
(étape `npm run build` de `.github/workflows/deploy.yml`).

Après une mise en ligne, l’app installée se met à jour à la réouverture : la fermer complètement, puis la rouvrir.

## Revenir avant l’audit « zéro défaut » (T-142)

L’audit est arrivé par un commit de fusion « T-142 ». La version d’avant est `4fa433f`.

```bash
git log --merges --oneline --grep "T-142" -1
git revert -m 1 <commit de fusion>
git push
```
