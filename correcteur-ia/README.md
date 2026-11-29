# Correcteur IA — mise en ligne

Ce dossier contient un petit serveur (un **Cloudflare Worker**) qui corrige les copies « Type Bac » du site Maths Première (`index.html`, à la racine du projet) avec Claude.

```
Téléphone (index.html)         ──photo + sujet + corrigé──▶  Worker Cloudflare  ──+ clé API secrète──▶  API Claude
                               ◀──verdicts, points, erreurs──                     ◀──────────────────────
```

La clé API reste **uniquement** dans le Worker (stockée comme secret par Cloudflare). Elle n'est jamais dans les fichiers du site.

---

## 1. Avant de commencer

- **Node.js** installé (déjà le cas sur ce PC).
- Un **compte Cloudflare** gratuit : <https://dash.cloudflare.com/sign-up>. Le plan gratuit suffit largement.
- Un **compte développeur Anthropic** : <https://console.anthropic.com>
  1. Ajoute quelques dollars de crédit (*Billing*).
  2. **Fixe une limite de dépense mensuelle** (*Limits*), par exemple 5 $ : c'est ta vraie sécurité contre toute surprise.
  3. Crée une clé API (*API Keys*). Copie-la, elle ne s'affiche qu'une fois. Ne la colle **jamais** dans le HTML ni dans un message.

## 2. Mettre le correcteur en ligne

Dans PowerShell :

```powershell
cd C:\Developpement\maths-premiere\correcteur-ia
```

```powershell
npm install
```

Connexion à Cloudflare (ouvre le navigateur) :

```powershell
npx wrangler login
```

Enregistre la clé API comme secret (colle-la quand c'est demandé) :

```powershell
npx wrangler secret put ANTHROPIC_API_KEY
```

Choisis un **code d'accès** (une phrase que toi seul connais, par exemple `parabole-violette-2026`) et enregistre-le :

```powershell
npx wrangler secret put ACCESS_CODE
```

Mets le Worker en ligne :

```powershell
npx wrangler deploy
```

Wrangler affiche l'adresse du correcteur, du type `https://second-degre-correcteur.<ton-nom>.workers.dev`. Garde-la.

> Si `wrangler secret put` est lancé avant le premier `deploy`, Wrangler propose de créer le Worker : réponds oui.

## 3. Brancher le site

1. Ouvre le site (`index.html`) sur ton téléphone ou ton ordinateur.
2. Passe une épreuve **Type Bac**, puis, à la correction, envoie la photo de ta copie.
3. Touche **Configurer le correcteur IA** et saisis l'adresse du Worker et ton code d'accès. Ils restent enregistrés sur l'appareil.
4. Touche **Corriger ma copie avec l'IA**. Compte de 30 secondes à 1 minute.

L'IA propose, pour chaque question, un verdict (juste, partiel, faux, ou non trouvé), les points, l'erreur précise et un conseil. Tu peux **changer chaque verdict** : la question repasse alors au barème standard (partiel = moitié des points). Puis enregistre ta note.

## 4. Coût

Modèle utilisé : **Claude Opus 5.5** (4 $ par million de jetons en entrée, 20 $ en sortie), à un niveau d'effort élevé pour bien lire l'écriture manuscrite.

| | Jetons (estimation) | Coût |
|---|---|---|
| Entrée : 1 à 2 photos réduites à 1 600 px, sujet et corrigé | ~12 000 | ~0,05 $ |
| Sortie : verdicts, erreurs et raisonnement | ~2 000 à 4 000 | ~0,04 à 0,08 $ |
| **Par copie** | | **~0,10 $** |

Cloudflare Workers est gratuit à cette échelle (plan gratuit : 100 000 requêtes par jour).

Pour essayer un modèle moins cher, change `MODEL` en haut de `src/index.js` :
- `claude-sonnet-5-5` : environ moitié prix.
- `claude-haiku-5-5` : environ 40 fois moins cher, mais lit moins bien l'écriture manuscrite. Avec Haiku, retire aussi les deux lignes `betas` et `fallbacks`, que ce modèle ne prend pas.

Compare sur 5 à 10 vraies copies avant de trancher, puis relance `npx wrangler deploy`.

## 5. Sécurité

- **Clé API** : secret Cloudflare, jamais envoyée au navigateur.
- **Code d'accès** : sans lui, le Worker refuse toute demande (erreur 401). Pour le changer, relance `npx wrangler secret put ACCESS_CODE`, puis mets-le à jour dans les réglages du site.
- **Origines** : par défaut `ALLOWED_ORIGINS = "*"`, pour que le fichier ouvert depuis le disque fonctionne. Si tu héberges le site (par exemple sur Cloudflare Pages), mets son adresse dans `wrangler.toml` et redéploie.
- **Limites** : 4 photos au maximum, taille et longueur des textes contrôlées. Les points renvoyés par l'IA sont bornés au barème de chaque question.
- **Limite de dépense** dans la console Anthropic : le filet de sécurité final.

## 6. Confidentialité

Les photos de copie sont envoyées à Anthropic pour être analysées. Le site l'indique à côté du bouton. Si d'autres élèves l'utilisent (surtout des mineurs), préviens-les, ainsi que leurs parents.

## 7. Tester sans clé ni dépense

```powershell
npm test
```

Ce test lance le Worker face à un faux serveur d'API et vérifie le code d'accès, les erreurs, la requête envoyée à Claude et le nettoyage de la réponse.

Pour voir les journaux du Worker en ligne (utile en cas de souci) :

```powershell
npx wrangler tail
```

## 8. Dépannage

| Message dans le site | Cause probable |
|---|---|
| Code d'accès incorrect | Le code saisi dans le site ne correspond pas au secret `ACCESS_CODE`. |
| Clé API refusée | Le secret `ANTHROPIC_API_KEY` est faux ou la clé a été supprimée. |
| Impossible de joindre le correcteur | Adresse mal recopiée, pas de connexion, ou navigateur qui bloque les appels depuis un fichier local. Dans ce dernier cas, héberge le site (Cloudflare Pages, gratuit). |
| Trop de demandes en même temps | Limite de débit de l'API : réessaie dans une minute. |
| Photo difficile à lire | Reprends la photo bien à plat, avec de la lumière et sans flou. |
