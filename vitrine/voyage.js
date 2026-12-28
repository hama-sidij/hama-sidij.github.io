// Le parcours sur une vraie image de la Terre (NASA Blue Marble, domaine public) : trois villes, et le chemin entre elles.
// terre.webp est la vue du ciel, relief.webp les hauteurs (sombre : mer, clair : montagnes).
import * as T from 'three';
import { std, boite, toile, plaque, pose, doux, mix, repere, image, FONT } from './objets.js';
import { nuage, hasard } from './points.js';
// une longitude et une latitude deviennent une place sur la carte (même cadre que les deux images)
const E = .355, KX = Math.cos(29 * Math.PI / 180), ici = (lon, lat) => [(lon + 4.25) * KX * E, -(lat - 25.25) * E];
export const VILLES = {
  nouakchott: { p: ici(-15.98, 18.09), cote: 1, nom: { fr: ['Nouakchott', 'Mauritanie'], en: ['Nouakchott', 'Mauritania'], ar: ['نواكشوط', 'موريتانيا'] } },
  sousse: { p: ici(10.64, 35.83), cote: -1, nom: { fr: ['Sousse', 'Tunisie'], en: ['Sousse', 'Tunisia'], ar: ['سوسة', 'تونس'] } },
  rabat: { p: ici(-6.84, 34.02), cote: 1, nom: { fr: ['Rabat', 'Maroc'], en: ['Rabat', 'Morocco'], ar: ['الرباط', 'المغرب'] } }
};
// la ville de chaque étape, de la plus ancienne à la plus récente
export const ETAPES_VILLES = ['nouakchott', 'sousse', 'nouakchott', 'nouakchott', 'rabat'];
// la photo de chaque étape (vitrine/ecoles), et le logo posé dessus s'il y en a un
export const LIEUX = [['jeil'], ['epi'], ['smart', 'smart-logo'], ['enseigne', 'smart-logo'], ['isga']];
export const SOL = .36, ZM = .9;
const rebond = x => { x = Math.min(1, Math.max(0, x)); return x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };

function avion() { const g = new T.Group(), b = std('#fffdf9', .4), o = std('#dd7146', .5), f = new T.Mesh(new T.CapsuleGeometry(.055, .36, 8, 20), b); f.rotation.x = Math.PI / 2; g.add(f); const aile = (l, p, z, m, y = 0) => { const s = new T.Shape(); s.moveTo(0, p / 2); s.lineTo(l, -p * .35); s.lineTo(l, -p * .75); s.lineTo(0, -p / 2); s.lineTo(-l, -p * .75); s.lineTo(-l, -p * .35); const q = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false }), m); q.rotation.x = Math.PI / 2; q.position.set(0, y, z); g.add(q); }; aile(.32, .17, .02, o); aile(.13, .09, -.19, o, .02); const d = boite(.014, .13, .09, .005, o); d.position.set(0, .08, -.2); g.add(d); g.traverse(m => { m.castShadow = true; }); return g; }

const LARG = 12.36, PROF = 11.96, CX = 150, CZ = 145;                          // la carte, et le nombre de points qui la dessinent
export async function voyage(scene, X, langue, premier, mobile) {   // premier : numéro de la vue d'ensemble ; les étapes suivent
  const g = new T.Group(); g.position.set(X, 0, ZM); scene.add(g); const [ciel, rel] = await Promise.all(['./terre.webp', './relief.webp'].map(u => image(new URL(u, import.meta.url).href)));
  const lire = (im, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(im, 0, 0, w, h); return k.getImageData(0, 0, w, h).data; }, tex = (im, c) => { const t = new T.Texture(im); if (c) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
  // le relief : la mer un peu plus bas que la terre, les montagnes plus haut, et du plat sous les villes
  const GX = mobile ? 170 : 260, GZ = Math.round(GX * PROF / LARG), R = lire(rel, GX + 1, GZ + 1), sol = new T.PlaneGeometry(LARG, PROF, GX, GZ), sp = sol.attributes.position; sol.rotateX(-Math.PI / 2);
  for (let i = 0; i < sp.count; i++) { const v = R[i * 4], plat = Math.min(...Object.values(VILLES).map(o => doux(.3, 1.1, Math.hypot(sp.getX(i) - o.p[0], sp.getZ(i) - o.p[1])))); sp.setY(i, SOL - .055 * (1 - doux(105, 160, v)) + doux(178, 255, v) * .13 * plat); } sol.computeVertexNormals();
  // la carte apparaît case par case, quand le point de chaque case est arrivé
  const al = hasard(23), H = new Uint8Array(CX * CZ).map(() => al() * 250), cases = new T.DataTexture(H, CX, CZ, T.RedFormat); cases.unpackAlignment = 1; cases.needsUpdate = true; const uk = { value: 0 };
  const mTerre = std('#fff', 1, 0, { map: tex(ciel, 1), roughnessMap: tex(rel) }); mTerre.onBeforeCompile = o => { o.uniforms.uk = uk; o.uniforms.cases = { value: cases }; o.fragmentShader = 'uniform float uk;uniform sampler2D cases;\n' + o.fragmentShader.replace('#include <map_fragment>', 'if(texture2D(cases,vec2(vMapUv.x,1.-vMapUv.y)).r*.7+.275>uk)discard;\n#include <map_fragment>'); };
  const terre = new T.Mesh(sol, mTerre); terre.receiveShadow = true; g.add(terre);
  const socle = new T.Group(); pose(socle, boite(12.72, .24, 12.32, .05, std('#fffdf9', .7)), 0, -.12); socle.position.y = SOL - .07; g.add(socle);
  // les points, aux couleurs de la carte
  const V0 = lire(ciel, CX, CZ), PT = [], C = [], D = [], h = [], q = new T.Color(); for (let z = 0; z < CZ; z++) for (let x = 0; x < CX; x++) { const o = (z * CX + x) * 4; PT.push(((x + .5) / CX - .5) * LARG, SOL + .02, ((z + .5) / CZ - .5) * PROF); q.setRGB(V0[o] / 255, V0[o + 1] / 255, V0[o + 2] / 255, T.SRGBColorSpace); C.push(q.r, q.g, q.b); D.push(-6 + (al() - .5) * 7, 1.5 + al() * 5, (al() - .5) * 8); h.push(H[z * CX + x] / 255); }
  const pts = nuage({ places: PT, couleurs: C, departs: D, heures: h, taille: .1 }); g.add(pts);
  // les villes : une épingle et un panneau
  let L = langue; const V = Object.entries(VILLES).map(([id, v]) => { const o = new T.Group(), e = repere('#e2452f'), [t, c] = toile(640, 250), pan = new T.Group(), face = plaque(1.24, .464, .06, std('#fff', .7, 0, { map: t })); e.scale.setScalar(.42); o.add(e); face.position.z = .0212; pan.add(boite(1.28, .5, .04, .06, std('#17181b', .6)), face); pan.rotation.x = -.32; pan.position.y = .98; o.add(pan); o.position.set(v.p[0], SOL, v.p[1]); g.add(o);
    const ecrire = () => { c.fillStyle = '#17181b'; c.fillRect(0, 0, 640, 250); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `800 92px ${FONT}`; c.fillText(v.nom[L][0], 320, 120); c.fillStyle = '#ffd28a'; c.font = `600 54px ${FONT}`; c.fillText(v.nom[L][1], 320, 200); t.needsUpdate = true; }; ecrire(); return { id, o, e, pan, ecrire, cote: v.cote }; });
  // les trajets : un arc par changement de ville
  const N = 90, trajets = []; ETAPES_VILLES.forEach((b, i) => { const a = ETAPES_VILLES[i - 1]; if (!a || a === b) return; const [ax, az] = VILLES[a].p, [bx, bz] = VILLES[b].p, d = Math.hypot(bx - ax, bz - az), k = trajets.length === 1 ? .16 : .1, c = new T.QuadraticBezierCurve3(new T.Vector3(ax, SOL + .05, az), new T.Vector3((ax + bx) / 2 + (bz - az) * k, SOL + d * .36, (az + bz) / 2 - (bx - ax) * k), new T.Vector3(bx, SOL + .05, bz)), m = new T.Mesh(new T.TubeGeometry(c, N, .032, 10), std(['#e2452f', '#1f6f5b', '#2563eb'][trajets.length % 3], .5)); m.castShadow = true; g.add(m); trajets.push({ i, c, m }); });
  const av = avion(); g.add(av); const P = new T.Vector3(), Q = new T.Vector3();
  const maj = (p, s) => {
    const poids = id => ETAPES_VILLES.reduce((m, v, i) => v === id ? Math.max(m, 1 - doux(.35, .85, Math.abs(p - premier - 1 - i))) : m, 0), fin = premier + ETAPES_VILLES.length, k = Math.min(1 - doux(.2, .8, premier - p), 1 - doux(.2, .62, p - fin)); g.visible = k > .002; if (!g.visible) return; uk.value = pts.userData.u.k.value = k; pts.visible = k < 1; pts.userData.u.o.value = 1 - doux(.28, .52, p - fin); socle.visible = k > .55; socle.scale.y = Math.max(.01, doux(.55, 1, k)); const deb = doux(.72, 1, k);
    const ens = 1 - doux(.15, .75, Math.abs(p - premier)), cible = ETAPES_VILLES[Math.round(p) - premier - 1]; av.visible = false;
    for (const v of V) { v.e.userData.vivre(s, v.id === cible ? 1 : .15); v.o.scale.setScalar(Math.max(.001, rebond(deb))); v.o.visible = deb > .01; const w = poids(v.id); v.pan.scale.setScalar(Math.max(.001, .82 * w, 1.6 * ens)); v.pan.visible = w > .01 || ens > .01; v.pan.position.y = mix(.92, 1.2, ens); v.pan.position.x = -v.cote * .34 * (1 - ens); }
    trajets.forEach(({ i, c, m }, j) => { const q = doux(.12, .88, p - (premier + i)), e = p <= premier ? doux(.42 - j * .1, .02, premier - p) : ens; const f = Math.max(q, e); m.visible = f > .004; m.geometry.setDrawRange(0, Math.floor(N * f) * 60);
      // une fois le trajet fini, la ligne se pose sur la carte
      const h = Math.max(ens, 1 - doux(.8, 1, p - (premier + i)), .012); m.scale.y = h; m.position.y = (SOL + .05) * (1 - h) - .02 * (1 - h); if (q > .004 && q < .996) { av.visible = true; c.getPointAt(q, P); c.getTangentAt(q, Q); av.position.copy(P); av.position.y = m.position.y + P.y * h + .1; Q.y *= h; g.updateWorldMatrix(true, false); av.lookAt(Q.add(av.position).applyMatrix4(g.matrixWorld)); av.scale.setScalar(1.5 * Math.min(1, q * 8, (1 - q) * 8)); } });
  };
  return { maj, echelle: x => { pts.userData.u.px.value = x; }, langue: l => { L = l; V.forEach(v => v.ecrire()); } };
}
