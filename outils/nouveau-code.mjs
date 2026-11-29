// Génère un nouveau code d'accès pour le site.
// Usage (depuis le dossier du projet) :  node outils/nouveau-code.mjs
//
// Le code s'affiche une seule fois à l'écran : note-le. Le site ne garde que son
// empreinte SHA-256, écrite dans js/moteur.js. Changer de code redemande le code
// sur tous les appareils, y compris ceux qui avaient déjà l'accès.
import { randomInt, createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sans 0/O, 1/I/L : rien à confondre
const part = n => Array.from({ length: n }, () => ALPHABET[randomInt(ALPHABET.length)]).join('');
const code = `${part(4)}-${part(4)}`;

// même calcul que accessDigest() dans js/moteur.js
const digest = createHash('sha256').update('mp-acces:' + code.toUpperCase().replace(/[\s-]/g, '')).digest('hex');

const moteur = fileURLToPath(new URL('../js/moteur.js', import.meta.url));
const src = readFileSync(moteur, 'utf8');
const re = /const ACCESS_HASH = '[^']*';/;
if (!re.test(src)) { console.error('ACCESS_HASH introuvable dans js/moteur.js'); process.exit(1); }
writeFileSync(moteur, src.replace(re, `const ACCESS_HASH = '${digest}';`));

console.log(`\nNouveau code d'accès : ${code}\n`);
console.log('Note-le : il n\'est enregistré nulle part.');
console.log('Ensuite, valide et publie la modification de js/moteur.js.\n');
