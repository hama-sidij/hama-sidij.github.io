// Le moteur commun des histoires : une application racontée au défilement.
// Chaque fichier de histoires/ décrit ses scènes ; ici, la caméra, le téléphone de départ et la fiche qui voyage.
import * as T from 'three';
import { charger, std, boite, toile, plaque, doux, mix, image, FONT, telephone, portable, socle } from './objets.js';
import { studio } from './studio.js';
const TAN = 2 * Math.tan(14 * Math.PI / 180), HT = 2.1, V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const rebond = x => { x = Math.min(1, Math.max(0, x)); return x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };
const couvrir = (g, i, w, h, dx = 0) => { const s = Math.max(w / i.width, h / i.height); g.drawImage(i, (w - i.width * s) / 2 + dx, h - i.height * s, i.width * s, i.height * s); };
export const police = (n, t) => `${n} ${t}px ${FONT}`;

export async function creer(canvas, { histoire, langue, textes, sens = 1, pont, flips = [] }) {
  const mobile = matchMedia('(pointer:coarse)').matches, ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }), { scene, eclairer, teindre, suivre, alleger } = studio(ren, mobile), cam = new T.PerspectiveCamera(28, 1, .05, 90);
  await charger(); const D = histoire.depart, X = histoire.X, N = X.length - 1, FIN = 2 * (N + 1), sortants = [], lueurs = [], alu = std('#e4e2de', .3, .72), ordi = D.type === 'ordi';
  let W = 1, Ht = 1, haut = false, etapes = [], plan = [], bas = [], but = 1, U = 1, vivant = true, avant = 0, lent = 0, mx = 0, my = 0, px = 0, py = 0, role = 0, vide = false, heure = pont ? pont.s : 2.4, gele = !!pont, glisse = pont ? 1 : 0, L = langue, TX = textes;
  if (pont && !pont.tactile) { px = mx = pont.x; py = my = pont.y; }
  const teintes = [...histoire.teintes, '#ece2d5'].map(c => new T.Color(c));

  // un écran qui glisse d'une page à l'autre ; plus(g, k) dessine par-dessus
  const ecran = async (w, h, pages, { depuis = .1, vers = .34, plus } = {}) => { const im = await Promise.all(pages.map(n => image(`bureau/img/${n}.webp`))), [tex, g] = toile(w, h); let vu = -1; const peindre = k => { k = Math.round(k * 200) / 200; if (k === vu) return; vu = k; const a = im[1] ? doux(depuis, vers, k) : 0; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); couvrir(g, im[0], w, h, -a * w * .28); if (a) { g.save(); g.translate(w * (1 - a), 0); g.fillStyle = '#f1f4f8'; g.fillRect(0, 0, w, h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); couvrir(g, im[1], w, h); g.restore(); } plus?.(g, k); tex.needsUpdate = true; }; peindre(0); return { tex, peindre }; };
  // chaque objet sort du sol quand son étape arrive, et y retourne ensuite
  const poser = (o, n, x, z, ry = 0, s = 1, i = 0, fin = n) => { o.position.set(X[n] + x, 0, z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); const b = new T.Box3().setFromObject(o); sortants.push({ o, n, i, x, fin, haut: b.max.y + .15, k: 0 }); return o; };
  // les lumières restent toujours dans la scène : en ajouter une en route ferait saccader
  const lier = (o, garder = true) => { const l = o.userData.lumiere; o.updateWorldMatrix(true, true); const p = l.getWorldPosition(V()); o.remove(l); if (garder) { l.position.copy(p); scene.add(l); lueurs.push([l, sortants.find(q => q.o === o)]); } return o; };
  const ici = o => sortants.find(q => q.o === o);

  // l'appareil de départ, placé comme dans la vitrine
  const tel = new T.Group(), corps = new T.Group(), pageTel = ordi ? await ecran(1490, 964, D.pages, D) : await ecran(720, 1566, D.pages, D);
  if (ordi) corps.add(portable(pageTel.tex, alu)); else { const t = telephone(pageTel.tex, HT, D.teinte); t.position.y = HT / 2; t.rotation.x = -.07; corps.add(t); tel.add(socle(D.socle[0], .3, D.socle[1])); } tel.add(corps); tel.position.z = D.z; scene.add(tel);
  const jusque = D.jusque || 0;

  // la fiche qui voyage d'une étape à l'autre
  const C = histoire.fiche, [tF, gF] = toile(1040, 720), fiche = new T.Group(); let stat = 0;
  const ecrireFiche = () => { const g = gF, ar = L === 'ar', bord = ar ? 980 : 60, px = ar ? 60 : 600, TF = TX.fiche3d; g.fillStyle = '#fffdf9'; g.fillRect(0, 0, 1040, 720); g.textBaseline = 'alphabetic'; g.direction = ar ? 'rtl' : 'ltr'; g.textAlign = 'start';
    g.save(); g.beginPath(); g.roundRect(px, 60, 380, 400, 30); g.clip(); C.dessin(g, px, stat); g.restore();
    g.fillStyle = '#6a6459'; g.font = police(600, 38); g.fillText(TX.apercu, bord, 108); g.fillStyle = '#17181b'; g.font = police(800, 76); const lignes = []; for (const m of TF.titre.split(' ')) { const e = lignes.length ? lignes.at(-1) + ' ' + m : m; if (lignes.length && g.measureText(e).width <= 500) lignes[lignes.length - 1] = e; else lignes.push(m); } lignes.forEach((l, i) => g.fillText(l, bord, 205 + i * 86));
    const y = 245 + lignes.length * 86; g.font = police(700, 42); const w = g.measureText(TF.puce).width + 56; g.fillStyle = C.puce; g.beginPath(); g.roundRect(ar ? bord - w : bord, y - 50, w, 74, 37); g.fill(); g.fillStyle = C.encre || '#fff'; g.fillText(TF.puce, ar ? bord - 28 : bord + 28, y + 1);
    g.fillStyle = C.couleurs[stat]; g.fillRect(0, 530, 1040, 190); g.fillStyle = '#fff'; g.font = police(800, 88); g.textAlign = 'center'; const M = g.measureText(TX.statuts[stat]).width; if (M > 960) g.font = police(800, 88 * 960 / M); g.fillText(TX.statuts[stat], 520, 658); tF.needsUpdate = true; };
  { const logo = await image(`bureau/img/${histoire.logo}.webp`), b = boite(1.5, 1.04, .05, .025, std('#fffdf9', .6)), f = plaque(1.46, 1.0108, .05, std('#fff', .6, 0, { map: tF })), d = plaque(1.46, 1.0108, .05, std(C.dos, .5)), l = plaque(.44, .44, .1, std('#fff', .5, 0, { map: (() => { const [t, g] = toile(256, 256); g.drawImage(logo, 0, 0, 256, 256); return t; })() })); f.position.z = .0262; d.rotation.y = Math.PI; d.position.z = -.0262; l.rotation.y = Math.PI; l.position.z = -.0275; fiche.add(b, f, d, l); scene.add(fiche); }

  // une étiquette dont le texte suit la langue
  const etiquettes = [], etiquette = (w, h, texte, { fond = '#fffdf9', encre = '#17181b', taille = .52, poids = 700 } = {}) => { const [t, g] = toile(Math.round(600 * Math.min(1, w)) + 40, Math.round((600 * Math.min(1, w) + 40) * h / w)), o = new T.Group(), cw = t.image.width, ch = t.image.height, ecrire = () => { g.fillStyle = fond; g.fillRect(0, 0, cw, ch); g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = L === 'ar' ? 'rtl' : 'ltr'; const l = [texte(TX)].flat(); let s = ch * taille / l.length ** .8; for (const m of l) { g.font = police(poids, s); s *= Math.min(1, cw * .9 / g.measureText(m).width); } g.font = police(poids, s); l.forEach((m, i) => g.fillText(m, cw / 2, ch / 2 + (i - (l.length - 1) / 2) * s * 1.25 + s * .06)); t.needsUpdate = true; }; const f = plaque(w - .03, h - .03, .03, std('#fff', .7, 0, { map: t })); f.position.z = .0262; o.add(boite(w, h, .05, .025, std(fond, .6)), f); etiquettes.push(ecrire); ecrire(); return o; };

  const acteurs = await histoire.scene({ T, V, X, scene, poser, lier, ici, etiquette, ecran, alu, ecrans: { tel: pageTel }, texte: () => TX }); ecrireFiche();
  const calculer = () => {
    const k = Math.max(1, 1.5 / (W / Ht)), R = W / Ht, v = (x, y, zz, ry, el, dist, dx, dy = 0) => ({ t: V(x, y, zz), ry, el, dist, dx: dx * sens, dy });
    const z = (n, x, y, zz, ry, el, h, l) => { const b = Math.min(.74, (n || !pont ? bas[n] || Ht * .42 : mix(bas[0], pont.bas, glisse)) / Ht + .012), libre = 1 - b, dist = Math.max(h / TAN / libre, l / TAN / R); return { t: V(x, y, zz), ry, el, dist, dx: 0, dy: b + mix(Math.min(libre / 2, h / TAN / dist * .62), libre / 2, n ? .55 : 0) - (ordi && !n ? .5 : .48) }; };
    etapes = histoire.cadres({ haut, k, v, z, X, sens }); etapes.push({ t: V(X[N] + 8, 9, 0), ry: 0, el: 0, dist: 11, dx: 0, dy: 0 }); plan = C.plan({ V, X, haut, sens }); sortants.forEach(q => { if (!q.n && q.x) q.o.position.x = q.x * (haut ? .86 : 1); }); acteurs.placer?.({ haut, sens });
  };
  const taille = () => { W = innerWidth; Ht = canvas.clientHeight || innerHeight; haut = W / Ht < .85; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * (lent > 1 ? .55 : lent ? .75 : 1)); ren.setSize(W, Ht, false); cam.aspect = W / Ht; calculer(); vide = false; };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { mx = e.clientX / W - .5; my = e.clientY / Ht - .5; } });
  const T0 = V(), teinte = new T.Color(), place = u => { const n = Math.min(N + 1, Math.floor(u / 2)), r = u - n * 2; return r < 1 ? [n, r] : [n + r - 1, 1]; };   // [étape, avancée dans l'étape]
  const dessiner = ms => {
    const dt = Math.min(.05, (ms - avant) / 1000 || .016); avant = ms; if (!vivant) return; const d = but - U; U += d * (1 - Math.exp(-dt * 6.5)); if (Math.abs(d) < .0008) U = but; const fini = U >= FIN && U === but; if (fini && vide) return; vide = fini;
    const [p, r] = place(U), s = heure += gele ? 0 : dt, a = n => p < n ? 0 : p > n ? 1 : r; px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4));
    if (glisse && !gele) { glisse = Math.max(0, glisse - dt / 1.1); const g = glisse; glisse = doux(0, 1, g); calculer(); glisse = g; }
    for (const q of sortants) { const e = p < q.n ? q.n - p : p > q.fin ? p - q.fin : 0, k = 1 - doux(.12 + q.i * .05, .62 + q.i * .06, e); q.o.visible = k > .002; q.o.position.y = -(1 - rebond(k)) * q.haut; q.k = k; }
    const kt = 1 - doux(.2, .8, p - jusque); tel.visible = kt > .002; tel.position.y = -(1 - rebond(kt)) * 2.9; const f1 = doux(0, 1, p);
    if (ordi) { corps.rotation.y = D.ry[haut ? 1 : 0] * .3 + px * .35; } else { corps.position.y = .3 + .16 + Math.sin(s * .9) * .03; corps.rotation.y = mix((haut || D.dx * sens >= 0 ? -.3 : .3) * (haut ? .7 : 1) + D.ry[haut ? 1 : 0], jusque ? haut ? .02 : -.2 * sens : 0, jusque ? f1 : 0) + px * .35 + (1 - doux(0, 1, kt)) * -1.4; corps.rotation.x = py * .12; }
    eclairer(1); acteurs.maj({ p, r, U, s, dt, a, role, haut, eclairer, rebond });
    lueurs.forEach(([l, q]) => { l.intensity *= q.k; });
    // la fiche : son chemin, ses demi-tours quand le statut change
    let e = 0, tours = 0; for (const f of flips) { if (U >= f) e++; tours += doux(f - .1, f + .1, U); } if (e !== stat) { stat = e; ecrireFiche(); }
    let i = 0; while (i < plan.length - 2 && U > plan[i + 1][0]) i++; const [u0, P0, s0, r0] = plan[i], [u1, P1, s1, r1] = plan[i + 1], kk = doux(u0, u1, U), ec = mix(s0, s1, kk); fiche.position.lerpVectors(P0, P1, kk); fiche.visible = ec > .012; fiche.scale.setScalar(Math.max(ec, .001)); fiche.position.y += Math.sin(s * 1.2) * .02 * Math.min(1, ec * 2); let vol = 0; for (const x of C.vols) { vol += doux(x, x + 1, U) % 1; tours += doux(x + .05, x + .95, U); } fiche.rotation.set(Math.sin(vol * Math.PI) * .18, mix(r0, r1, kk) + tours * Math.PI * 2 + px * .2, Math.sin(vol * Math.PI) * -.12);
    // le studio et la caméra
    const n = Math.min(N, Math.floor(p)), k = doux(0, 1, p - n), A = etapes[n], B = etapes[n + 1]; teinte.lerpColors(teintes[n], teintes[n + 1], doux(.2, .8, p - n)); teindre(teinte);
    T0.lerpVectors(A.t, B.t, k); const ry = mix(A.ry, B.ry, k) + px * .09, el = mix(A.el, B.el, k) - py * .03, di = mix(A.dist, B.dist, k) + Math.sin(k * Math.PI) * 1.3, sx = mix(A.dx, B.dx, k), sy = mix(A.dy, B.dy, k); cam.position.set(T0.x + Math.sin(ry) * Math.cos(el) * di, T0.y + Math.sin(el) * di, T0.z + Math.cos(ry) * Math.cos(el) * di); cam.lookAt(T0); suivre(T0.x); cam.near = 1.6; cam.setViewOffset(W, Ht, -sx * W, -sy * Ht, W, Ht); ren.render(scene, cam);
  };
  let n = 0, somme = 0, der = 0; const mesurer = ms => { if (der && ms - der < 250 && vivant) { somme += ms - der; if (++n === 50) { if (somme / 50 > 27 && lent < 2) { lent++; if (lent === 2) alleger(); taille(); } n = somme = 0; } } der = ms; };
  taille(); addEventListener('resize', taille); await ren.compileAsync(scene, cam); scene.traverse(o => { for (const m of [o.material].flat()) for (const k of ['map', 'bumpMap', 'emissiveMap']) if (m?.[k]?.image) ren.initTexture(m[k]); });
  return { photo: () => { ren.render(scene, cam); return canvas.toDataURL('image/jpeg', .82); }, degeler: () => { gele = false; }, demarrer: () => ren.setAnimationLoop(ms => { dessiner(ms); mesurer(ms); }), aller: u => { but = u; }, sauter: u => { U = but = u; }, places: b => { bas = b; calculer(); }, role: r => { role = r; }, langue: (l, t, s) => { L = l; TX = t; sens = s; ecrireFiche(); etiquettes.forEach(f => f()); acteurs.langue?.(); calculer(); vide = false; }, etat: () => ({ U: +U.toFixed(3), but, lent, stat, role, appels: ren.info.render.calls, triangles: ren.info.render.triangles }) };
}
