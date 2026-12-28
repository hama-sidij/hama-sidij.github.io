// LES APPLICATIONS DE LA VITRINE, dans l'ordre d'affichage.
// Pour en ajouter une (exemple avec l'id « nouvelle ») :
//   1. bureau/data.js   : une ligne dans P (id, nom, couleur, icône, captures) ;
//   2. bureau/textes.js : ses textes dans projets, en français, anglais et arabe ;
//   3. bureau/img/      : ic-nouvelle.webp (icône) et ac-nouvelle.webp (sa page d'accueil) ;
//   4. vitrine/couches.js : une ligne dans PILES (de quoi l'application est faite) ;
//   5. ici              : une ligne dans APPS. Le menu, la 3D, le parcours et la caméra s'adaptent tout seuls.
// En option : une démonstration (bureau/essais.js), des objets autour (DECORS dans objets.js),
// une histoire (nouvelle.html, histoires/nouvelle.js et histoires/textes-nouvelle.js, puis histoire: true ici).
//
// type : 'tel' ou 'ordi' ; teinte du téléphone : argent, bleu ou orange ; place : [x, z] à l'accueil, h : hauteur du socle ;
// joint : sur un écran court, le haut de la page d'accueil reste en haut et ses boutons en bas ; [où commencent les boutons, longueur du fondu].
// fond : couleur derrière le logo quand l'écran s'allume ; ciel : couleur du studio ; tap : le vrai bouton de la page d'accueil [x, y, collé en bas].
export const APPS = [
  { id: 'lkarne', type: 'tel', teinte: 'argent', place: [-1.62, .75], h: .3, angle: .28, socle: ['#dd7146', .74], fond: '#f2f2f7', ciel: '#c3dcbd', vue: [.06, .1], tap: [.5, .912, 1], joint: [.86, 1], arabe: true, histoire: true },
  { id: 'medinaty', type: 'tel', teinte: 'bleu', place: [0, -.4], h: .98, angle: .02, socle: ['#e8b54d', .86], fond: '#1d4fd0', ciel: '#bccff0', vue: [-.08, -.12], tap: [.5, .876, 1], joint: [.838, 110], histoire: true },
  { id: 'mawjoud', type: 'tel', teinte: 'orange', place: [1.62, .75], h: .54, angle: -.3, socle: ['#1f4f4b', .74], fond: '#1a3b58', ciel: '#f4cdb0', vue: [.02, -.1], tap: [.5, .568, 0], histoire: true },
  { id: 'hospa', type: 'ordi', place: [0, 2.52], fond: '#0b5f8f', ciel: '#bfe3e8', vue: [.16, .14], tap: [.683, .677, .5], histoire: true }
];
export const ACCUEILS = (id, langue) => `bureau/img/ac-${id}${langue === 'ar' && APPS.find(a => a.id === id)?.arabe ? '-ar' : ''}.webp`;
