// Le moteur de la vitrine : lumière, caméra, socles qui montent, entrée dans les appareils.
import * as T from 'three';
import { charger, std, boite, toile, plaque, image, doux, mix, ecran, telephone, portable, socle, DECORS, ETAPES } from './objets.js';
import { APPS } from './apps.js';
import { voyage, LIEUX, VILLES, ETAPES_VILLES, SOL, ZM } from './voyage.js';
import { studio } from './studio.js';
import { portrait } from './portrait.js';
import { couches } from './couches.js';
import { nuage, signature, hasard, degrade } from './points.js';

const TAN = 2 * Math.tan(14 * Math.PI / 180), H = 2.1, BAS = .3;            // ouverture de l'objectif, taille des téléphones, hauteur d'un socle présenté
const XM = 19, XC = 33;                                                       // la carte du parcours, puis la carte de visite
// les numéros d'étape : 0 accueil, 1 compétences, puis les projets, la carte vue d'en haut, ses étapes, la page libre et le contact
const P0 = 2, NE = ETAPES_VILLES.length, VUE = P0 + APPS.length, E0 = VUE + 1, LIBRE = E0 + NE, FIN = LIBRE + 1;
const TEINTES = ['#ece2d5', '#e3edfb', ...APPS.map(a => a.ciel), '#e6dcc8', ...['#f2dcae', '#c2dad3', '#bfe3e8', '#bccff0', '#f4c8b0'], '#ece2d5', '#ece2d5'].map(c => new T.Color(c));
// une nouvelle application sans place précise se range derrière les autres
const PLACES = [[-3.05, -.7], [3.05, -.7], [-1.5, -2], [1.5, -2]]; let libres = 0; for (const a of APPS) a.place ||= PLACES[libres++ % 4];
const rebond = x => { x = Math.min(1, Math.max(0, x)); return x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };

export async function creer(canvas, { role, langue = 'fr', sens = 1, clic, entree = false, pret, pile = 0, nommer }) {
  const mobile = matchMedia('(pointer:coarse)').matches, ren = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const { scene, eclairer, teindre, suivre: eclairerIci, alleger } = studio(ren, mobile), cam = new T.PerspectiveCamera(28, 1, .05, 90);

  // devant la scène, collés à la caméra : le fond clair de l'accueil, les points et les couches
  const fondS = new T.Scene(), devant = new T.Scene(), camD = new T.PerspectiveCamera(); devant.environment = scene.environment; devant.environmentIntensity = .6;
  await charger(); const [carte, moi, pil] = await Promise.all([voyage(scene, XM, langue, VUE, mobile), portrait(devant, fondS, cam), couches(devant, pile, langue)]);
  const rendre = () => { camD.projectionMatrix.copy(cam.projectionMatrix); camD.projectionMatrixInverse.copy(cam.projectionMatrixInverse); ren.autoClear = false; if (!moi.opaque()) ren.render(scene, cam); if (p < P0) { ren.render(fondS, camD); ren.clearDepth(); ren.render(devant, camD); } };
  const titane = std('#dedad3', .24, .95), alu = std('#e4e2de', .3, .72), appareils = [], decors = [], vivants = [];
  const [tOmbre, gO] = toile(256, 256); { const r = gO.createRadialGradient(128, 128, 20, 128, 128, 128); r.addColorStop(0, '#3a2616cc'); r.addColorStop(.55, '#3a261655'); r.addColorStop(1, '#3a261600'); gO.fillStyle = r; gO.fillRect(0, 0, 256, 256); }
  const tache = (x, z, w, d) => { const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: tOmbre, transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .004, z); m.renderOrder = 1; scene.add(m); return m; };
  const poser = (id, n, x, z, h, corps, ry, S, couleur, cy, base = Math.min(h, BAS)) => { const g = new T.Group(); g.position.set(x, 0, z); corps.rotation.order = 'YXZ'; if (S) g.add(socle(S, h, couleur)); g.add(corps); g.userData.id = id; scene.add(g); const a = { id, n, g, corps, ry, h, cy, x, z, S, base, ombre: S ? tache(x, z, S * 2.9, S * 2.9) : tache(x, z, 3.7, 2.7), e: 0, f: 0, saut: 0, tour: 0, elan: 0, vire: 0, la: false }; appareils.push(a); return a; };
  const E = Object.fromEntries(APPS.map(a => [a.id, ecran(...(a.type === 'ordi' ? [1490, 964] : [720, 1566]), { icone: 'ic-' + a.id, fond: a.fond, page: 'ac-' + a.id, arabe: a.arabe && `ac-${a.id}-ar` })])); for (const e of Object.values(E)) e.langue(langue);
  const debout = t => { const c = new T.Group(); t.position.y = H / 2; t.rotation.x = -.07; c.add(t); c.userData.ecran = t.userData.ecran; return c; };
  APPS.forEach((d, i) => { const [x, z] = d.place, tel = d.type !== 'ordi'; let c; if (tel) c = debout(telephone(E[d.id].tex, H, d.teinte || 'argent')); else { const l = portable(E[d.id].tex, alu); c = new T.Group(); c.add(l); c.userData.ecran = l.userData.ecran; } const [coul, S] = d.socle || ['#e8b54d', .74], a = tel ? poser(d.id, P0 + i, x, z, d.h ?? .4, c, d.angle || 0, S, coul, H / 2) : poser(d.id, P0 + i, x, z, 0, c, d.angle || 0, 0, 0, .78); a.tel = tel; a.ordi = !tel; a.vue = d.vue || [0, 0]; });
  // les décors : ils sortent du sol autour de l'application présentée
  for (const a of appareils) DECORS[a.id]?.().forEach(([o, x, z, ry, s], i) => { o.position.set(a.x + x, 0, a.z + z); o.rotation.y = ry; o.scale.setScalar(s); scene.add(o); const b = new T.Box3().setFromObject(o); decors.push({ o, n: a.n, i, dx: x, a, haut: b.max.y + .1 }); if (o.userData.vivre) vivants.push([o, a.n]); });
  // le parcours : à côté de chaque ville, la photo du lieu dans son cadre, et un objet devant
  const photos = await Promise.all(LIEUX.map(([n, logo]) => Promise.all([n, logo].map(x => x && image(`vitrine/ecoles/${x}.webp`))))), tirage = im => { const t = new T.Texture(im); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return new T.MeshBasicMaterial({ map: t, toneMapped: false }); };
  const tableau = i => { const [im, logo] = photos[i], h = 1.32, w = h * im.width / im.height, c = new T.Group(), blanc = std('#fffdf9', .55), f = plaque(w, h, .04, tirage(im)); c.add(boite(w + .1, h + .1, .06, .05, blanc)); f.position.z = .032; c.add(f); if (logo) { const l = plaque(.62, .195, .03, tirage(logo)), b = boite(.66, .235, .05, .03, blanc); b.position.set(-w / 2 + .3, -h / 2 + .02, .05); l.position.set(-w / 2 + .3, -h / 2 + .02, .077); c.add(b, l); } c.position.set(VILLES[ETAPES_VILLES[i]].cote * .2, h / 2 + .12, -.3); c.rotation.x = -.05; return c; };
  ETAPES(E, alu, titane).forEach(([o, , c], i) => { const g = new T.Group(), v = VILLES[ETAPES_VILLES[i]]; g.add(o, tableau(i)); o.scale.multiplyScalar(.6); o.position.add(new T.Vector3(v.cote * .3, 0, .34)); const a = poser('etape' + i, E0 + i, XM + v.p[0] + v.cote * .86, v.p[1] + ZM + .12, SOL + .16, g, v.cote * -.15, .5, c, .4, SOL + .16); a.ville = XM + v.p[0]; if (o.userData.vivre) vivants.push([o, E0 + i]); });
  // la carte de visite, au bout du chemin
  const [tCarte, gC] = toile(1240, 800);
  const dessinerCarte = r => { gC.fillStyle = '#fffdf9'; gC.fillRect(0, 0, 1240, 800); gC.fillStyle = '#17181b'; gC.textAlign = 'center'; gC.font = '700 62px "Schibsted Grotesk","IBM Plex Sans Arabic",sans-serif'; gC.fillText('Hama Sidi Jekani', 620, 530); gC.font = '500 42px "Schibsted Grotesk","IBM Plex Sans Arabic",sans-serif'; gC.fillText(r, 620, 605); tCarte.needsUpdate = true; }; dessinerCarte(role);
  let encre, tEncre = 0;
  { const c = new T.Group(), k = new T.Group(), b = boite(1.86, 1.2, .035, .017, std('#fffdf9', .7)), f = plaque(1.82, 1.16, .04, std('#fff', .65, 0, { map: tCarte })); f.position.z = .019; k.add(b, f);
    { const n = 7000, r = hasard(5), P = [], C = [], D = [], h = [], q = new T.Color(); signature(n).forEach(([x, y], i) => { P.push(x * 1.47, .15 + y * 1.47, .024); degrade(q, x + .5); C.push(q.r * .8, q.g * .8, q.b * .8); D.push((r() - .5) * 5, 1 + r() * 2, 1 + r() * 2.5); h.push(Math.min(1, (x + .5) * .85 + r() * .15)); }); encre = nuage({ places: P, couleurs: C, departs: D, heures: h, taille: .0125, garde: 1 }); k.add(encre); } k.position.y = .62; k.rotation.x = -.12; c.add(k); const p = boite(1.1, .1, .3, .04, std('#17181b', .5)); p.position.y = .05; c.add(p); poser('carte', FIN, XC, .4, .5, c, -.18, 1.12, '#dd7146', .62, .5); }
  await Promise.all(Object.values(E).map(e => e.pret)); if (entree) for (const e of Object.values(E)) e.eteindre();

  // l'entrée : les points écrivent le nom, puis forment le visage
  let intro = entree ? 0 : 9, vite = 1, prevenu = !entree; if (!entree) moi.sauter(1.2);

  let W = 1, Ht = 1, haut = false, etapes = [], p = 0, but = 0, px = 0, py = 0, mx = 0, my = 0, vivant = true, avant = 0, lent = 0, survol = null, bas = [], zoom = null, prise = null, seq = 0, boiteR = null;
  const calculer = () => {
    const a = id => appareils.find(q => q.id === id), v = (d, ry, el, dist, dx, dy) => ({ t: new T.Vector3(d.x, d.base + d.cy, d.z), ry, el, dist, dx: dx * sens, dy }), k = Math.max(1, 1.5 / (W / Ht)), R = W / Ht, vide = { t: new T.Vector3((XM + XC) / 2, 9, 0), ry: 0, el: 0, dist: 11, dx: 0, dy: 0 }, cote = i => i % 2 ? -.2 : .2;
    // téléphone : l'objet se place dans l'espace libre sous le texte
    const z = (n, o, h, l, monte = 0) => { const b = Math.min(.72, (bas[n] || Ht * .42) / Ht + .015), libre = 1 - b, dist = Math.max(h / TAN / libre, l / TAN / R); return { ...o, dist, dx: 0, dy: b + Math.min(libre / 2, h / TAN / dist * .62) - .5 + monte }; };
    const P = appareils.filter(q => q.n < VUE), ville = i => { const q = a('etape' + i); return { t: new T.Vector3(mix(q.ville, q.x, .55), SOL + .55, q.z), ry: i % 2 ? .1 : -.1, el: .42 }; };
    etapes = haut ? [{ t: new T.Vector3(0, 1.4, .6), ry: .04, el: .12, dist: 12, dx: 0, dy: 0 }, { t: new T.Vector3(0, 1.4, .6), ry: .04, el: .12, dist: 12, dx: 0, dy: 0 }, ...P.map(q => q.tel ? z(q.n, v(q, q.vue[1], .08), 2.85, 2.6, .02) : z(q.n, v(q, q.vue[1], .26), 2.3, 3.2)), z(VUE, { t: new T.Vector3(XM, .3, ZM), ry: 0, el: .95 }, 11.2, 12.6), ...ETAPES_VILLES.map((_, i) => z(E0 + i, ville(i), 2.6, 3.3, .02)), vide, z(FIN, v(a('carte'), .02, .1), 2.3, 2.75, .03)]
      : [{ t: new T.Vector3(0, 1.45, .6), ry: .03, el: .13, dist: 10.6 * k, dx: 0, dy: 0 }, { t: new T.Vector3(0, 1.45, .6), ry: .03, el: .13, dist: 10.6 * k, dx: 0, dy: 0 }, ...P.map((q, i) => q.tel ? v(q, q.vue[0], .08, 7.2, cote(i), 0) : v(q, q.vue[0], .24, 7.9 * Math.max(1, k * .95), cote(i), 0)),
        { t: new T.Vector3(XM, .3, ZM), ry: -.12 * sens, el: .72, dist: 25 * k, dx: .17 * sens, dy: .01 }, ...ETAPES_VILLES.map((_, i) => ({ ...ville(i), dist: 7.4 * Math.max(1, k * .92), dx: (i % 2 ? -.17 : .17) * sens, dy: .02 })), vide, v(a('carte'), .08, .1, 6.6 * k, .2, 0)];
    moi.placer({ R, tan: TAN, haut, b: Math.min(.62, (bas[0] || Ht * .42) / Ht), px: Ht * ren.getPixelRatio(), dpr: ren.getPixelRatio(), sens }); pil.placer(TAN * 9.2 * R, TAN * 9.2, boiteR && [boiteR[0] / W, boiteR[1] / Ht, boiteR[2] / W, boiteR[3] / Ht], Math.min(.45, (haut || Ht < 560 ? 86 : 72) / (boiteR?.[3] || 500))); carte.echelle(Ht * ren.getPixelRatio() / TAN); encre.userData.u.px.value = Ht * ren.getPixelRatio() / TAN;
    // sur un écran étroit, les décors se rapprochent
    decors.forEach(d => { d.o.position.x = d.a.x + d.dx * (haut ? .86 : 1); });
  };
  const taille = () => { W = innerWidth; Ht = canvas.clientHeight || innerHeight; haut = W / Ht < .85; ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * (lent > 1 ? .55 : lent ? .75 : 1)); ren.setSize(W, Ht, false); cam.aspect = W / Ht; calculer(); canvas.dataset.vide = ''; };
  const rayon = new T.Raycaster(), souris = new T.Vector2(), viser = e => { if (zoom) return null; souris.set(e.clientX / W * 2 - 1, 1 - e.clientY / Ht * 2); rayon.setFromCamera(souris, cam); let o = rayon.intersectObjects(appareils.filter(a => a.e > .6).map(a => a.g), true)[0]?.object; while (o && !o.userData.id) o = o.parent; return o ? appareils.find(a => a.id === o.userData.id) : null; };
  const dehors = e => e.target.closest?.('a,button,dialog,.libre,#carte,#haut');
  // tourner un appareil avec le doigt ou la souris
  addEventListener('pointerdown', e => { if (dehors(e) || intro < 4 || e.button) return; const a = viser(e); if (a) prise = { a, x: e.clientX, x0: e.clientX, t: e.timeStamp, bouge: false }; });
  addEventListener('pointermove', e => { if (prise) { const d = e.clientX - prise.x; prise.x = e.clientX; if (Math.abs(e.clientX - prise.x0) > 7) prise.bouge = true; if (prise.bouge) { prise.a.tour += d * .0095; prise.a.elan = d * .0095 * 60; } } if (e.pointerType === 'touch') return; mx = e.clientX / W - .5; my = e.clientY / Ht - .5; const s = prise?.a || (dehors(e) ? null : viser(e)); survol = s?.id || null; document.documentElement.style.cursor = prise?.bouge ? 'grabbing' : s ? (/^etape/.test(s.id) ? 'grab' : 'pointer') : ''; });
  let glisse = false; const lacher = () => { glisse = !!prise?.bouge; prise = null; setTimeout(() => glisse = false, 60); }; addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);
  document.addEventListener('click', e => { if (glisse || dehors(e) || intro < 4) return; const a = viser(e); if (!a) { if (p < .3) moi.onde(); return; } a.saut = 1; if (!/^etape/.test(a.id)) clic(a.id, e); });

  const T0 = new T.Vector3(), q0 = new T.Quaternion(), pz = new T.Vector3(), qz = new T.Quaternion(), n0 = new T.Vector3(), m0 = new T.Matrix4(), haute = new T.Vector3(), teinte = new T.Color();
  const dessiner = ms => {
    const dt = Math.min(.05, (ms - avant) / 1000 || .016); avant = ms; if (!vivant) return;
    if (intro < 9) { intro += dt * vite; eclairer(doux(1.5, 2.9, intro)); if (!prevenu && intro > 3.1) { prevenu = true; pret?.(); } if (intro > 4.6) { intro = 9; eclairer(1); } }
    const d = but - p; p += d * (1 - Math.exp(-dt * 6.5)); if (Math.abs(d) < .0004) p = but; const vide = Math.abs(but - LIBRE) < .01 && p === but; if (vide && canvas.dataset.vide) return; canvas.dataset.vide = vide ? '1' : '';
    px += (mx - px) * (1 - Math.exp(-dt * 4)); py += (my - py) * (1 - Math.exp(-dt * 4)); const s = ms / 1000; let kz = 0;
    if (zoom) { zoom.k = Math.min(1, Math.max(0, zoom.k + (zoom.ouvre ? 1 : -1) * dt / .95)); kz = doux(0, 1, zoom.k); }
    for (const a of appareils) { const n = a.n, ici = etapes[n], projet = n < VUE, parc = n >= E0 && n < LIBRE, loin = Math.abs(p - n);
      const pres = projet ? 1 - doux(.38, .95, loin) : parc ? 1 - doux(.12, .48, loin) : 1 - doux(.38, .95, loin), foc = 1 - doux(0, .6, loin); a.e = pres; a.f = foc;
      a.g.visible = pres > .002; if (!a.g.visible && !a.ombre.visible) continue; a.g.position.y = -(1 - pres) * (a.h + (a.S ? (parc ? 1.3 : 2.5) : 1.9)) - (projet ? (a.h - a.base) * foc : 0); a.ombre.material.opacity = doux(.35, 1, pres) * .72; a.ombre.visible = pres > .3;
      a.saut = Math.max(0, a.saut - dt * 1.6); const mien = zoom?.id === a.id ? kz : 0, tel = !!a.tel, lev = (foc * (tel ? .16 + Math.sin(s * .9) * .03 : 0) + (parc ? foc * (.05 + Math.sin(s * 1.1) * .025) : 0) + Math.sin(a.saut * Math.PI) * .14 + (survol === a.id ? .04 : 0)) * (1 - mien); a.corps.position.y += (a.h + lev - a.corps.position.y) * Math.min(1, dt * 12);
      if (prise?.a !== a) { a.tour += a.elan * dt; a.elan *= Math.exp(-dt * 2.6); if (Math.abs(a.elan) < .5) { const tr = Math.round(a.tour / 6.2832) * 6.2832; a.tour += (tr - a.tour) * (1 - Math.exp(-dt * 1.7)); } }
      // en arrivant sur un projet, le téléphone fait un tour complet et montre son dos
      if (tel) { if (loin < .5 && !a.la && intro === 9) { a.la = true; if (!zoom && prise?.a !== a) a.vire = .001; } else if (loin > .85) a.la = false; if (a.vire) { a.vire += dt / 2.1; if (a.vire >= 1) a.vire = 0; } }
      const vers = tel ? ici.ry + (ici.dx >= 0 ? -.3 : .3) * (haut ? .7 : 1) : a.ordi ? ici.ry * .3 : a.ry; a.corps.rotation.y = (mix(a.ry, vers, foc) + px * .35 * (foc * .8 + .2) + a.tour + doux(0, 1, a.vire) * 6.2832 + (tel ? doux(0, 1, 1 - Math.min(1, pres)) * 1.4 : 0)) * (1 - mien); a.corps.rotation.x = tel ? py * .12 * foc * (1 - mien) : 0; E[a.id]?.suivre(dt, pres > .9); }
    if (p > VUE - .6) for (const e of Object.values(E)) e.suivre(dt, true);   // les appareils posés sur la carte sont déjà allumés
    for (const q of decors) { const k = (1 - doux(.12 + q.i * .05, .5 + q.i * .06, Math.abs(p - q.n))) * (1 - doux(.1, .7, kz)); q.o.visible = k > .002; q.o.position.y = -(1 - rebond(k)) * q.haut; }
    for (const [o, n] of vivants) if (o.visible || n >= E0) o.userData.vivre(s, 1 - doux(.2, .7, Math.abs(p - n)));
    carte.maj(p, s); moi.maj(dt, s, p, vite, mx, my, px, py); tEncre = p > FIN - .45 ? Math.min(1, tEncre + dt / 2.6) : p < FIN - .7 ? 0 : tEncre; encre.userData.u.k.value = tEncre;
    // le studio prend la couleur de l'application
    const i = Math.min(FIN - 1, Math.floor(p)), k = doux(0, 1, p - i), A = etapes[i], B = etapes[i + 1]; teinte.lerpColors(TEINTES[i], TEINTES[i + 1], doux(.2, .8, p - i)); teindre(teinte);
    T0.lerpVectors(A.t, B.t, k); let ry = mix(A.ry, B.ry, k) + px * .09, el = mix(A.el, B.el, k) - py * .03, di = mix(A.dist, B.dist, k) + Math.sin(k * Math.PI) * 1.1, sx = mix(A.dx, B.dx, k), sy = mix(A.dy, B.dy, k);
    if (intro < 9) { const e = 1 - doux(2.3, 4.4, intro); T0.lerp(n0.set(0, 3.1, -4.2), e); di = mix(di, Math.max(9.5, 10.4 / TAN / (W / Ht)) + (1 - doux(0, 2.6, intro)) * 1.2, e); el *= 1 - e; ry *= 1 - e; sx *= 1 - e; sy *= 1 - e; }
    cam.position.set(T0.x + Math.sin(ry) * Math.cos(el) * di, T0.y + Math.sin(el) * di, T0.z + Math.cos(ry) * Math.cos(el) * di); cam.up.set(0, 1, 0); cam.lookAt(T0);
    if (zoom) { // la caméra se place exactement devant l'écran de l'appareil
      const f = zoom.f, [, eh] = f.userData.taille, r = zoom.rect; f.updateWorldMatrix(true, false); m0.extractRotation(f.matrixWorld); n0.set(0, 0, 1).applyMatrix4(m0); haute.set(0, 1, 0).applyMatrix4(m0); pz.setFromMatrixPosition(f.matrixWorld); T0.copy(pz); pz.addScaledVector(n0, eh * Ht / (TAN * r.h)); q0.copy(cam.quaternion); n0.copy(cam.position); cam.position.copy(pz); cam.up.copy(haute); cam.lookAt(T0); qz.copy(cam.quaternion); cam.position.lerpVectors(n0, pz, kz); cam.quaternion.slerpQuaternions(q0, qz, kz); sx = mix(sx, (r.x + r.l / 2) / W - .5, kz); sy = mix(sy, (r.y + r.h / 2) / Ht - .5, kz); }
    if (p < P0) { cam.updateMatrixWorld(); moi.viser(appareils[0].corps.userData.ecran, H); const vu = doux(.66, .94, p) * (1 - doux(1.08, 1.34, p)), r = pil.maj(dt, s, p > .2 ? vu : 0, px, py); moi.couches(r.P, doux(.35, 1, vu)); nommer?.(r.noms, r.force); }
    eclairerIci(T0.x);
    cam.near = zoom ? .05 : 1.6; cam.setViewOffset(W, Ht, -sx * W, -sy * Ht, W, Ht); rendre();
    if (zoom?.ouvre && zoom.k === 1 && zoom.fini) { const f = zoom.fini; zoom.fini = null; f(); } if (zoom && !zoom.ouvre && !zoom.k) { const f = zoom.fini; zoom = null; f?.(); }
  };
  // si l'appareil a du mal, on baisse un peu la finesse
  let n = 0, somme = 0, der = 0; const mesurer = ms => { if (der && ms - der < 250 && vivant && intro === 9) { somme += ms - der; if (++n === 50) { if (somme / 50 > 27 && lent < 2) { lent++; if (lent === 2) alleger(); taille(); } n = somme = 0; } } der = ms; };
  taille(); addEventListener('resize', taille); cam.position.set(0, 3, 12); await Promise.all([ren.compileAsync(scene, cam), ren.compileAsync(devant, camD)]); for (const S of [scene, devant]) S.traverse(o => { for (const m of [o.material].flat()) for (const k of ['map', 'bumpMap', 'emissiveMap']) if (m?.[k]?.image) ren.initTexture(m[k]); }); ren.setAnimationLoop(ms => { dessiner(ms); mesurer(ms); });
  return {
    // une image de la scène, pour que la page suivante commence exactement ici
    photo: () => { rendre(); return canvas.toDataURL('image/jpeg', .82); },
    aller: x => { but = x; }, sauter: x => { p = but = x; }, vivre: v => { vivant = v; canvas.dataset.vide = ''; }, passer: () => { if (intro < 9) { vite = 7; } }, places: (b, r) => { bas = b; boiteR = r; calculer(); }, ouvrirPile: (i, c) => pil.choisir(i, c),
    entrer: (id, rect) => new Promise(ok => { const a = appareils.find(q => q.id === id); a.elan = 0; a.tour += doux(0, 1, a.vire) * 6.2832; a.vire = 0; a.la = true; a.tour = Math.atan2(Math.sin(a.tour), Math.cos(a.tour)); if (Math.abs(but - a.n) > .3) { p = but = a.n; } E[id].suivre(9, true); survol = null; document.documentElement.style.cursor = ''; zoom = { id, f: a.corps.userData.ecran, rect, k: 0, ouvre: true, fini: ok, n: ++seq }; }),
    cadrer: r => { if (zoom) { zoom.rect = r; vivant = true; requestAnimationFrame(() => requestAnimationFrame(() => { if (zoom?.k === 1) vivant = false; })); } }, sortir: () => new Promise(ok => { vivant = true; if (!zoom) return ok(); zoom.ouvre = false; zoom.fini = ok; }),
    sansEntree: () => { if (intro < .2) { intro = 9; eclairer(1); } }, format: id => { const [l, h] = appareils.find(q => q.id === id).corps.userData.ecran.userData.taille; return h / l; }, langue: (r, s, l) => { sens = s; for (const e of Object.values(E)) e.langue(l); carte.langue(l); pil.langue(l); dessinerCarte(r); calculer(); canvas.dataset.vide = ''; }, etat: () => ({ vire: Math.max(...appareils.map(a => a.vire)), p: +p.toFixed(3), but, intro, lent, zoom: zoom && zoom.k, tours: Object.fromEntries(appareils.filter(a => Math.abs(a.tour) > .05).map(a => [a.id, +a.tour.toFixed(2)])), visibles: appareils.filter(a => a.e > .6).map(a => a.id) })
  };
}
