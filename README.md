# Maths Première — entraînement, cours et sujets type bac

Ouvre **`index.html`** dans un navigateur : ça marche directement, sans installation ni serveur.

## Organisation

```
maths-premiere/
├── index.html                  écrans de l'application + chargement des scripts
├── css/app.css                 design (variables, composants, mode sombre)
├── correcteur-ia/              correction IA facultative du Type Bac (Cloudflare Worker, voir son README)
└── js/
    ├── moteur.js               moteur commun
    └── chapitres/              un fichier par chapitre
        ├── probas-cond.js          1. Probabilités conditionnelles
        ├── second-degre.js         2. Second degré
        ├── suites.js               3. Suites
        ├── derivation.js           4. Dérivation
        ├── variables-aleatoires.js 5. Variables aléatoires
        ├── exponentielle.js        6. Fonction exponentielle
        ├── trigonometrie.js        7. Fonctions trigonométriques
        ├── produit-scalaire.js     8. Produit scalaire
        └── geometrie-reperee.js    9. Géométrie repérée
```

### Le moteur (`js/moteur.js`)

Il gère tout ce qui est commun aux chapitres :
- l'accueil (les 9 chapitres, « Reprendre », « Mes points faibles ») ;
- le menu d'un chapitre ;
- les sessions et l'entraînement libre ;
- la saisie et la vérification étape par étape ;
- le bilan par notion, l'historique et les statistiques ;
- le Type Bac (chrono, photo, correction, note, correction IA facultative) ;
- le cours (liste, recherche, chapitres, fenêtre par-dessus un exercice).

Il contient aussi les outils mathématiques partagés : fractions exactes, affichage des formules (dont `vec('AB')` pour un vecteur fléché), tableaux de signes et de variations, champs de saisie, pilules, intervalles.

Les étapes de saisie réutilisables sont dans `App.ui` (section 20 du moteur) : `numPart` (champs numériques), `formulaPart` (formule à trous), `choicePart` (pilules), `rootsPart` (valeurs dans n'importe quel ordre), `variationsPart`, `varTable3`, et `piPart` (angles saisis avec π, par exemple `5π/6`). Un chapitre les appelle au lieu de les recopier, éventuellement via un petit raccourci qui fixe ses options (texte d'aide, affichage).

### Un module de chapitre (`js/chapitres/<id>.js`)

Un module ne contient que le **contenu** du chapitre. Il est enfermé dans une fonction `(function () { … })();`, pour que ses noms internes n'entrent pas en conflit avec ceux des autres chapitres, et se termine par :

```js
App.registerChapter({
  id: "second-degre",          // doit exister dans CATALOGUE (moteur.js)
  levels: { 1: { desc }, 2: { desc }, 3: { desc } },
  notions: { cle: { label, art, tip } },
  buildExercise(cfg) { … },    // cfg = { level } ou { notion }
  bac: [ … ],                  // sujets Type Bac
  cours: [ … ],                // chapitres du cours
  notionCours: { notion: idDuChapitreDeCours },
  videoQuery: { notion: "recherche YouTube" },
  monkaPage: "https://www.maths-et-tiques.fr/…",
});
```

`buildExercise(cfg)` renvoie `{ tag, statement, parts, correction }`. Chaque élément de `parts` est une étape qui suit le format `{ notion, title, el, ready(), check(), answer(), keys?, skip?(), onShow?(), _solve?() }`. `_solve()` remplit la bonne réponse : il ne sert qu'aux tests automatiques. Les chapitres 1 et 3 à 9 servent de modèle.

### Ajouter un chapitre

1. Crée `js/chapitres/<id>.js` sur le modèle d'un chapitre existant (par exemple `exponentielle.js`).
2. Ajoute `<script src="js/chapitres/<id>.js"></script>` dans `index.html`, **avant** `App.start()`.

Le chapitre apparaît alors automatiquement à l'accueil, avec ses 6 cartes.

## Code d'accès

Au premier lancement, le site demande un code d'accès. Une fois le bon code saisi, l'appareil ne le redemande plus. La saisie ignore les majuscules, les espaces et les tirets.

Le code n'est écrit **nulle part** dans le site : `js/moteur.js` ne contient que son empreinte SHA-256 (`ACCESS_HASH`). Pour changer de code, par exemple s'il a trop circulé :

```powershell
node outils/nouveau-code.mjs
```

Le script affiche le nouveau code (note-le, il n'est enregistré nulle part) et met à jour l'empreinte. Valide et publie ensuite la modification : tous les appareils redemanderont le code, y compris ceux qui avaient déjà l'accès.

C'est un filtre pour les visiteurs, pas une protection forte : sans serveur, quelqu'un d'à l'aise avec les outils de développement du navigateur peut contourner l'écran. Pour une vraie protection, il faut un contrôle côté hébergeur (par exemple Cloudflare Access).

## Données enregistrées (localStorage)

| Clé | Contenu |
|---|---|
| `mp:<chapitre>:historique` | sessions et épreuves Type Bac du chapitre |
| `mp:<chapitre>:scores` | score de l'entraînement libre, par niveau |
| `mp:<chapitre>:coursVus` | chapitres de cours déjà ouverts |
| `mp:bacExam` | épreuve en cours (reprise après rechargement) |
| `mp:reprise` | dernier endroit visité (« Reprendre là où je me suis arrêté ») |
| `mp:iaConfig` | adresse et code du correcteur IA |
| `mp:acces` | empreinte du code d'accès accepté sur cet appareil |

Au premier lancement, les données de l'ancienne page `second-degre.html`, la première version du site (`historique2nd`, `scores2nd`, `coursVus`, `bacExam`, `iaConfig`), sont **copiées** dans les nouvelles clés. Les anciennes clés ne sont jamais effacées.

La copie ne marche que si les deux pages partagent le même stockage : même site hébergé, ou fichiers ouverts depuis le disque dans Chrome ou Edge. Firefox isole chaque fichier local : il faut alors repartir de zéro, ou héberger le site.
