# Gestion d'affectation — feuille journalière

Une seule page qui remplace la feuille d'affectation papier : on choisit la date et la
vacation, on clique sur **Générer**, et chaque poste est rempli par un agent qualifié, sans
doublon et en évitant de reprendre le poste de la veille. La feuille s'imprime en A4 paysage
ou s'enregistre en image PNG pour être envoyée telle quelle.

![Feuille d'affectation générée](2-capture-feuille.png)

## Ce que fait l'outil

- **Affectation automatique** : chaque poste est rempli à son effectif, avec des agents
  qualifiés pour ce poste, jamais la même personne deux fois, et un roulement par rapport à
  la veille. Le calcul est un flot maximal sur un graphe agents → postes, avec un coût qui
  pénalise les répétitions et les postes pénibles.
- **Qualification** : chaque agent a la liste des postes qu'il peut tenir ; un poste tenu par
  un agent non qualifié est signalé en rouge.
- **Correction à la main** : un clic sur un nom, un poste ou un renfort ouvre l'édition. Un
  poste complet propose l'échange (⇄) avec la personne qui l'occupe.
- **Verrou** : le cadenas du numéro de ligne garde cette ligne telle quelle à la prochaine
  génération.
- **Contrôle avant envoi** : postes remplis, agents affectés, doublons, non qualifiés, lignes
  verrouillées, et les agents restés disponibles sous la feuille.
- **Sorties** : image PNG de la feuille affichée, impression A4 paysage, CSV et Excel.
- **Historique** : les journées déjà générées se rouvrent depuis le bouton ⚙.

## Écran

![Écran principal](1-capture-ecran.png)

Le bandeau porte le nom du projet et sa marque, la navigation (Feuille du jour, Agents,
Postes, Aide), les actions (Générer, Enregistrer en image, Imprimer, ⚙), puis la date, la
vacation et l'état du jour. La feuille reste le centre de l'écran : Agents, Postes et Aide
s'ouvrent en fenêtres, on ne quitte jamais la feuille.

## Données de démonstration

Le site s'ouvre avec un jeu **fictif** : cinq équipes, quatorze postes et quarante agents
inventés, signalés par la pastille « Démo — données fictives ». Aucune donnée réelle
d'exploitation n'est présente dans ce dépôt.

Pour travailler avec vos propres données, bouton **⚙** :

| Action | Fichier | Contenu |
| --- | --- | --- |
| Importer (JSON) | `sauvegarde-affectation-AAAA-MM-JJ.json` | tout : équipes, postes, agents, journées |
| Importer (CSV) | `nom;postes` | un agent par ligne, postes autorisés séparés par `|` |
| Exporter une sauvegarde | JSON | à recharger ici ou sur un autre appareil |
| Exporter le roster | CSV | vos agents et leurs postes, modifiable dans Excel |

Le fichier est lu par le navigateur, sur votre appareil. Rien n'est envoyé à un serveur, et
rien ne part sur GitHub. Les données de travail vivent dans le `localStorage` du navigateur.

## Structure du projet

```
index.html          la page : bandeau, feuille, fenêtres Agents / Postes / Aide
css/style.css       la mise en forme, l'impression et l'écran
js/donnees.js       le jeu de démonstration (équipes, postes, agents)
js/app.js           affectation (flot maximal), édition, verrous, exports, import
assets/             logo et favicon
1-capture-ecran.png capture d'écran de l'écran principal
2-capture-feuille.png  capture d'écran de la feuille générée
```

Deux bibliothèques sont chargées depuis un CDN : Bootstrap 5 (mise en page des fenêtres) et
html2canvas (export PNG). Sans Bootstrap la page reste utilisable ; sans html2canvas
l'impression reste disponible.

## Lancer en local

Aucune compilation, aucun serveur applicatif :

```bash
git clone https://github.com/housamemaazouz/gestion-affectation.git
cd gestion-affectation
python3 -m http.server 8000
# puis http://localhost:8000
```

## Déploiement

Le site est publié par GitHub Pages depuis la branche `main`, à la racine du dépôt :
<https://housamemaazouz.github.io/gestion-affectation/>

## Notes

- Les noms, équipes et postes livrés ici sont inventés pour la démonstration.
- L'outil est en français, sans dépendance à un compte ou à un service payant.
