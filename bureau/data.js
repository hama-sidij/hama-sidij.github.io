// Ce qui ne dépend pas de la langue : icônes, couleurs, images, liens. Les phrases sont dans textes.js.
import { icones } from './icones.js';
import { T } from './textes.js';
export const GH = 'https://github.com/hama-sidij', LI = 'https://www.linkedin.com/in/hama-sidi-jekani-5501133b8/', CV = 'assets/cv-hama-sidi-jekani.pdf', MAIL = 'hamasidijekani1@gmail.com', CREDLY = 'https://www.credly.com/go/bmz0Ivn8';
export const PHOTO = 'bureau/img/moi.webp';   // la photo de Hama ; vide, les initiales « HS » la remplacent
// le portrait rond, ou les initiales tant qu'il n'y a pas de photo
export const rond = (cl = '') => PHOTO ? `<img class="rond moi ${cl}" src="${PHOTO}" alt="Hama Sidi Jekani">` : `<span class="rond moi ${cl}">HS</span>`;
const P = [
  { id: 'lkarne', nom: "L'karne", c: '#0a5c41', icone: 'bureau/img/ic-lkarne.webp', url: GH + '/lkarne', tete: ['lk-accueil', 'lk-clients'], vues: ['lk-accueil', 'lk-clients', 'lk-activite', 'lk-accueil-arabe'] },
  { id: 'medinaty', nom: 'Medinaty', c: '#1d4fd0', icone: 'bureau/img/ic-medinaty.webp', url: 'medinaty.html', tete: ['md-mobile-accueil', 'md-mobile-signaler'], vues: ['md-mobile-bienvenue', 'md-mobile-accueil', 'md-mobile-signaler', 'md-tableau-de-bord', 'md-reclamations', 'md-carte'] },
  { id: 'mawjoud', nom: 'Mawjoud', c: '#1a3b58', icone: 'bureau/img/ic-mawjoud.webp', tete: ['mj-annuaire', 'mj-fiche'], vues: ['mj-annuaire', 'mj-arabe', 'mj-fiche'] },
  { id: 'hospa', nom: 'Hospa', c: '#0b5f8f', icone: 'bureau/img/ic-hospa.webp', large: 'hs-tableau-de-bord', vues: ['hs-connexion', 'hs-tableau-de-bord', 'hs-rendez-vous', 'hs-medecin', 'hs-medicaments'] }
];
const C = { projets: '#e9edf2', ia: '#3b1a8f', parcours: '#ffd84f', competences: '#23282d', certificats: '#0d5a60', cv: '#4a2fd0', contact: '#0b5fd0', corbeille: '#e9edf2', safari: '#1687e0', photos: '#e9edf2', reglages: '#6b7480', moi: '#d9502a' };
// Pour la frise : début, fin, études ou stage, projet lié, mots-clés.
export const FRISE = [[2026.75, 2028.5, 'e', '', ['IA', 'Big Data']], [2026.17, 2026.5, 's', 'medinaty', ['Flutter', 'Angular', 'Laravel', 'MySQL']], [2025.5, 2025.67, 's', 'hospa', ['Angular', 'Laravel', 'MySQL', 'Figma']], [2023.7, 2026.5, 'e', '', ['Angular', 'Laravel', 'Flutter', 'SwiftUI']], [2023.3, 2023.55, 'e', '', []]];
export const haute = n => /^(lk|md-mobile|mj)/.test(n);   // capture de téléphone
export const CERTS = ['cert-ibm', 'cert-data', 'cert-reseau'];
export let t = T.fr, projets = [], pages = [], langue = 'fr';
export function choisirLangue(l) {
  langue = T[l] ? l : 'fr'; t = T[langue];
  projets = P.map(p => ({ ...p, ...t.projets[p.id], images: p.vues, vues: p.vues.map((v, i) => [v, t.projets[p.id].vues[i]]) }));
  pages = Object.keys(C).map(id => ({ id, nom: t.apps[id], c: C[id], icone: icones[id], clair: ['projets', 'corbeille', 'parcours', 'photos'].includes(id) }));
}
export const trouver = id => projets.find(p => p.id === id) || pages.find(p => p.id === id);
