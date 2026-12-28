// Les compétences : chaque application ouverte en couches (ce qu'on voit, le serveur, les données).
import * as T from 'three';
import { std, boite, toile, plaque, telephone, doux, mix, image, ombre } from './objets.js';
import { APPS, ACCUEILS } from './apps.js';
// PILES : pour une nouvelle application, une ligne ici, de l'écran jusqu'aux données. « site » : capture du site, « tel » : elle a un téléphone.
export const PILES = [
  { id: 'lkarne', tel: true, couches: [['ecran', ['SwiftUI']], ['donnees', ['SwiftData']]] },
  { id: 'medinaty', tel: true, site: 'md-tableau-de-bord', couches: [['ecrans', ['Flutter', 'Angular']], ['serveur', ['Laravel']], ['donnees', ['MySQL']]] },
  { id: 'mawjoud', tel: true, couches: [['ecran', ['Flutter']], ['serveur', ['Supabase']], ['donnees', ['PostgreSQL']]] },
  { id: 'hospa', site: 'ac-hospa', couches: [['ecran', ['Angular']], ['serveur', ['Laravel']], ['donnees', ['MySQL']]] },
  { id: 'data', couches: [['modeles', ['Python', 'pandas', 'scikit-learn']], ['traitement', ['Spark', 'Scala', 'Docker']], ['donnees', ['Hadoop', 'Hive']]], aussi: ['NumPy', 'Matplotlib', 'Seaborn', 'Jupyter'] }
];
export const NOMS = {
  fr: { ecran: 'L’écran', ecrans: 'Les écrans', serveur: 'Le serveur', donnees: 'Les données', modeles: 'Les modèles', traitement: 'Le traitement', data: 'Big Data et IA' },
  en: { ecran: 'The screen', ecrans: 'The screens', serveur: 'The server', donnees: 'The data', modeles: 'The models', traitement: 'The processing', data: 'Big Data and AI' },
  ar: { ecran: 'الشاشة', ecrans: 'الشاشات', serveur: 'الخادم', donnees: 'البيانات', modeles: 'النماذج', traitement: 'المعالجة', data: 'البيانات والذكاء' }
};
// tous les outils, rangés par rôle : une ligne chacun. Un nouvel outil s'ajoute ici.
export const RANGS = [['ecrans', ['Flutter', 'Angular', 'SwiftUI', 'Next.js']], ['serveur', ['Laravel', 'Supabase']], ['donnees', ['MySQL', 'PostgreSQL', 'SwiftData']], ['big', ['Hadoop', 'Hive', 'Spark', 'Scala', 'Docker']], ['ia', ['Python', 'pandas', 'NumPy', 'scikit-learn', 'Matplotlib', 'Seaborn', 'Jupyter']]];
export const ROLES = {
  fr: { ecrans: 'Écrans', serveur: 'Serveur', donnees: 'Données', big: 'Big Data', ia: 'IA' },
  en: { ecrans: 'Screens', serveur: 'Server', donnees: 'Data', big: 'Big Data', ia: 'AI' },
  ar: { ecrans: 'الشاشات', serveur: 'الخادم', donnees: 'البيانات', big: 'البيانات الضخمة', ia: 'الذكاء الاصطناعي' }
};
export const TEINTE = (n, i) => ['#2f62de', '#d2405a', '#6b46e0'][i === n - 1 ? 2 : i];
// les piles où sert un outil : [numéro de pile, numéro de couche]
export const ou = outil => PILES.flatMap((p, i) => { const c = p.couches.findIndex(([, l]) => l.includes(outil)); return c >= 0 ? [[i, c]] : p.aussi?.includes(outil) ? [[i, 0]] : []; });

const D = 9.2, RY = .74, POLICE = '"Schibsted Grotesk",sans-serif';
export async function couches(scene, depart, langue) {
  await document.fonts.load(`800 60px ${POLICE}`);
  const tex = im => { const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }, vue = async n => tex(await image(n)), lampe = std('#c8ffd9', .4, 0, { emissive: '#58e08a', emissiveIntensity: .9 });
  const ecrire = (g, mots, w, h, y, z) => { const L = 1000, H = Math.round(L * h / w), [t, c] = toile(L, H); c.clearRect(0, 0, L, H); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 210; const pas = () => H / mots.length; do { f -= 4; c.font = `800 ${f}px ${POLICE}`; } while (f > pas() * .8 || mots.some(m => c.measureText(m).width > L * .96)); mots.forEach((m, i) => c.fillText(m, L / 2, pas() * (i + .5))); const p = plaque(w, h, .01, new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); p.position.set(0, y, z); g.add(p); };
  const dalle = (w, h, q) => { const g = new T.Group(); g.add(boite(w, h, .13, .06, new T.MeshPhysicalMaterial({ color: q, roughness: .34, clearcoat: .55, clearcoatRoughness: .3 }), 6)); return g; };
  // le serveur : trois tiroirs et leurs voyants ; les données : un cylindre ; les modèles : un petit réseau
  const tiroirs = (g, w, h) => { const c = new T.Color(TEINTE(3, 1)).lerp(new T.Color('#fff'), .22); for (let i = 0; i < 3; i++) { const y = -h * .02 - i * h * .155, b = boite(w * .78, h * .115, .1, .035, std(c, .4)); b.position.set(0, y, .09); g.add(b); for (let j = 0; j < 3; j++) { const v = new T.Mesh(new T.SphereGeometry(.032, 16, 12), lampe); v.position.set(-w * .32 + j * .11, y, .15); g.add(v); } } };
  const cylindre = (g, w, h) => { const c = new T.Color(TEINTE(3, 2)).lerp(new T.Color('#fff'), .3), r = Math.min(w * .27, h * .24), e = h * .125; for (let i = 0; i < 3; i++) { const b = ombre(new T.Mesh(new T.CylinderGeometry(r, r, e, 48), std(c, .35))); b.position.set(0, -h * .33 + i * e * 1.16, .1); b.scale.z = .5; g.add(b); } };
  const neurones = (g, w, h) => { const N = [3, 4, 2].map((n, i, l) => Array.from({ length: n }, (_, j) => new T.Vector3((i - 1) * w * .28, -h * .2 + (j - (n - 1) / 2) * h * .125, .16))), b = std('#fff', .35), f = std('#a9c1ff', .5); N.forEach((c, i) => c.forEach(p => { const s = ombre(new T.Mesh(new T.SphereGeometry(.085, 24, 18), b)); s.position.copy(p); g.add(s); if (i < 2) for (const q of N[i + 1]) { const d = q.clone().sub(p), t = new T.Mesh(new T.CylinderGeometry(.012, .012, d.length(), 8), f); t.position.copy(p).addScaledVector(d, .5); t.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); g.add(t); } })); };
  const fenetre = (t, w, h) => { const g = new T.Group(); g.add(boite(w, h, .1, .06, std('#fdfdfe', .4))); const f = plaque(w - .1, h - .28, .03, new T.MeshBasicMaterial({ map: t, toneMapped: false })); f.position.set(0, -.09, .054); g.add(f); ['#ff6b5e', '#f6bd3b', '#4fc566'].forEach((c, i) => { const r = new T.Mesh(new T.CircleGeometry(.035, 24), new T.MeshBasicMaterial({ color: c, toneMapped: false })); r.position.set(-w / 2 + .14 + i * .12, h / 2 - .115, .054); g.add(r); }); return g; };
  const ecrans = {}, sites = {};
  const piles = await Promise.all(PILES.map(async (p, n) => {
    const a = APPS.find(x => x.id === p.id), haut = !p.site && p.id !== 'data', [w, h] = haut ? [2, 3.5] : [3.5, 2.55], g = new T.Group(), N = p.couches.length, C = [];
    for (let i = 0; i < N; i++) { const [role, outils] = p.couches[i], q = TEINTE(N, i); let c;
      if (!i && a) { c = new T.Group(); if (p.site) { const [l, k] = p.id === 'hospa' ? [1490, 964] : [1400, 875], f = fenetre(sites[p.id] = await vue(`bureau/img/${p.site}.webp`), w, w * k / l + .22); c.add(f); } if (p.tel) { const t = telephone(ecrans[p.id] = await vue(ACCUEILS(p.id, langue)), p.site ? 2.3 : 3.7, a.teinte || 'argent'); if (p.site) t.position.set(-w * .43, -.1, .62); c.add(t); } }
      else { c = dalle(w, h, q); if (haut) ecrire(c, outils, w * .84, h * .2, h * .26, .067); else ecrire(c, outils.length > 2 ? [outils.slice(0, 2).join('  '), outils.slice(2).join('  ')] : [outils.join('  ')], w * .84, h * (outils.length > 2 ? .36 : .24), h * .27, .067); (role === 'modeles' ? neurones : role === 'donnees' ? cylindre : tiroirs)(c, w, h); }
      g.add(c); C.push({ g: c, l: 0 }); }
    // de quoi faire apparaître la pile en pointillés
    const M = []; g.traverse(o => { if (!o.material) return; const m = o.material = o.material.clone(); if (!m.transparent) m.alphaHash = true; M.push([m, m.opacity]); }); g.visible = false; scene.add(g); return { g, C, M, w, h, N, tel: p.tel && !p.site, duo: p.tel && p.site, opa: -1 };
  }));
  const soleil = new T.DirectionalLight('#fff4e6', 2.5); soleil.position.set(-4, 7, -D + 8); soleil.target.position.set(0, 0, -D); soleil.castShadow = true; soleil.shadow.mapSize.setScalar(1024); Object.assign(soleil.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 22 }); soleil.shadow.bias = -.0008; soleil.shadow.normalBias = .02; soleil.shadow.radius = 5; scene.add(soleil, soleil.target, new T.HemisphereLight('#ffffff', '#dfe5f5', .9));
  let ici = depart, vers = depart, k = 1, eclat = -1, centre = [0, 0], VL = 1, VH = 1, boiteV = [0, 0, 1, 1], pied = .1, survolX = 0; const v = new T.Vector3(), ec = p => p.w > 3 ? 2.35 : 2.15;
  return {
    // boite : la place dans la page (0 à 1), marge : la part gardée en bas pour les noms des couches
    placer(vl, vh, b, marge) { VL = vl; VH = vh; if (b) boiteV = b; pied = marge; },
    choisir(i, couche = -1) { eclat = couche; vers = i; }, langue(l) { for (const id in ecrans) image(ACCUEILS(id, l)).then(im => { ecrans[id].image = im; ecrans[id].needsUpdate = true; }); },
    // vu : 0 caché, 1 bien visible. Rend les places des noms sous chaque couche (0 à 1 dans l'écran)
    maj(dt, s, vu, px, py) {
      if (vers !== ici) { k = Math.max(0, k - dt / .32); if (!k) ici = vers; } else k = Math.min(1, k + dt / .75);
      const P = piles[ici], e = vers !== ici ? doux(0, 1, k) : 1 - (1 - k) ** 3 * Math.cos(k * 5), o = vu * (vers !== ici ? doux(0, .8, k) : doux(0, .45, k)), pas = ec(P);
      piles.forEach((q, i) => { q.g.visible = i === ici && o > .004; }); if (o !== P.opa) { P.opa = o; for (const [m, op] of P.M) m.opacity = op * o; }
      const RX = P.w > 3 ? .36 : .2, ry = RY + px * .55 + Math.sin(s * .45) * .035, rx = RX + py * .22, L = (P.N - 1) * pas, W = P.w * Math.cos(RY) + L * Math.sin(RY) + .25, H = P.h * Math.cos(RX) + L * Math.cos(RY) * Math.sin(RX) + P.w * Math.sin(RY) * Math.sin(RX) + .2, [x, y, l, h] = boiteV, bh = h * (1 - pied), ech = Math.min(l * VL / W, bh * VH / H) * .94;
      P.g.scale.setScalar(ech); P.g.rotation.set(rx, ry, 0, 'XYZ'); P.g.position.set((x + l / 2 - .5) * VL, (.5 - y - bh / 2) * VH, -D);
      P.C.forEach((c, i) => { c.l += ((i === eclat && vers === ici ? 1 : 0) - c.l) * (1 - Math.exp(-dt * 8)); c.g.position.set(0, c.l * .24 + Math.sin(s * 1.1 + i * 1.3) * .03, ((P.N - 1) / 2 - i) * pas * mix(.12, 1, e)); }); P.g.updateMatrixWorld(true);
      return { P, noms: o > .3 && P.C.map((c, i) => { const X = a => { v.set(a, -P.h / 2 - .1 - (P.tel ? .12 : P.duo && !i ? .4 : 0), 0).applyMatrix4(c.g.matrixWorld); const d = D / -v.z; return [v.x * d / VL + .5, .5 - v.y * d / VH]; }; const [x, y] = X(-P.w * (P.duo && !i ? .3 : .46)); return [x, y]; }), force: Math.min(1, Math.max(0, (k - .45) / .4)) * (vers === ici ? 1 : 0) * vu }; }
  };
}
