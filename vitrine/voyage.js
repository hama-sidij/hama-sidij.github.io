// Le parcours sur une vraie carte (côtes : Natural Earth, domaine public) : trois villes, et le chemin entre elles.
import * as T from 'three';
import { std, boite, toile, plaque, pose, doux, mix, cyl, repere, FONT } from './objets.js';
import { palmier } from './ville.js';
// une longitude et une latitude deviennent une place sur la carte (même calcul que pour terres.json)
const E = .355, KX = Math.cos(29 * Math.PI / 180), ici = (lon, lat) => [(lon + 4.25) * KX * E, -(lat - 25.25) * E];
export const VILLES = {
  nouakchott: { p: ici(-15.98, 18.09), cote: 1, nom: { fr: ['Nouakchott', 'Mauritanie'], en: ['Nouakchott', 'Mauritania'], ar: ['نواكشوط', 'موريتانيا'] } },
  sousse: { p: ici(10.64, 35.83), cote: -1, nom: { fr: ['Sousse', 'Tunisie'], en: ['Sousse', 'Tunisia'], ar: ['سوسة', 'تونس'] } },
  rabat: { p: ici(-6.84, 34.02), cote: 1, nom: { fr: ['Rabat', 'Maroc'], en: ['Rabat', 'Morocco'], ar: ['الرباط', 'المغرب'] } }
};
// la ville de chaque étape, de la plus ancienne à la plus récente
export const ETAPES_VILLES = ['nouakchott', 'sousse', 'nouakchott', 'nouakchott', 'rabat'];
export const SOL = .36, ZM = .9;
const rebond = x => { x = Math.min(1, Math.max(0, x)); return x >= 1 ? 1 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; };

function avion() { const g = new T.Group(), b = std('#fffdf9', .4), o = std('#dd7146', .5), f = new T.Mesh(new T.CapsuleGeometry(.055, .36, 8, 20), b); f.rotation.x = Math.PI / 2; g.add(f); const aile = (l, p, z, m, y = 0) => { const s = new T.Shape(); s.moveTo(0, p / 2); s.lineTo(l, -p * .35); s.lineTo(l, -p * .75); s.lineTo(0, -p / 2); s.lineTo(-l, -p * .75); s.lineTo(-l, -p * .35); const q = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .014, bevelEnabled: false }), m); q.rotation.x = Math.PI / 2; q.position.set(0, y, z); g.add(q); }; aile(.32, .17, .02, o); aile(.13, .09, -.19, o, .02); const d = boite(.014, .13, .09, .005, o); d.position.set(0, .08, -.2); g.add(d); g.traverse(m => { m.castShadow = true; }); return g; }
function bateau() { const g = new T.Group(), s = new T.Shape(); s.moveTo(-.2, .08); s.lineTo(.22, .08); s.lineTo(.13, -.03); s.lineTo(-.14, -.03); const c = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .1, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), std('#dd7146', .5)); c.position.z = -.05; g.add(c); pose(g, cyl(.007, .007, .36, std('#8a5a34', .7), 8), 0, .25); const v = new T.Shape(); v.moveTo(.015, 0); v.lineTo(.2, 0); v.lineTo(.015, .3); const w = new T.Mesh(new T.ShapeGeometry(v), std('#fffdf9', .8, 0, { side: 2 })); w.position.y = .11; g.add(w); g.traverse(m => { m.castShadow = true; }); return g; }

export async function voyage(scene, X, langue, premier) {   // premier : numéro de la vue d'ensemble ; les étapes suivent
  const terres = await (await fetch(new URL('./terres.json', import.meta.url))).json(), g = new T.Group(); g.position.set(X, 0, ZM); scene.add(g);
  pose(g, boite(12.5, .16, 12.1, .06, std('#1a3b58', .6)), 0, .08); pose(g, boite(12.36, .1, 11.96, .04, std('#62aed8', .35)), 0, .17);
  const dessus = std('#f4e4c1', .92), bord = std('#dcbf8c', .9); for (const t of terres) { const s = new T.Shape(t.map(([x, z]) => new T.Vector2(x, -z))), e = new T.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelThickness: .02, bevelSize: .015, bevelSegments: 2, curveSegments: 1 }); e.rotateX(-Math.PI / 2); const m = new T.Mesh(e, [dessus, bord]); m.position.y = .215; m.castShadow = m.receiveShadow = true; g.add(m); }
  for (const [lon, lat, s] of [[-9, 20.5, .3], [-6, 23.5, .24], [2, 33, .3], [5, 31.5, .24], [-11, 15, .32]]) { const p = palmier(), [x, z] = ici(lon, lat); p.scale.setScalar(s); pose(g, p, x, SOL - .01, z); p.rotation.y = lon; }
  const bat = bateau(); g.add(bat);
  // les villes : une épingle et un panneau
  let L = langue; const V = Object.entries(VILLES).map(([id, v]) => { const o = new T.Group(), e = repere('#e2452f'), [t, c] = toile(640, 250), pan = new T.Group(), face = plaque(1.24, .464, .06, std('#fff', .7, 0, { map: t })); e.scale.setScalar(.42); o.add(e); face.position.z = .0212; pan.add(boite(1.28, .5, .04, .06, std('#17181b', .6)), face); pan.rotation.x = -.32; pan.position.y = .98; o.add(pan); o.position.set(v.p[0], SOL, v.p[1]); g.add(o);
    const ecrire = () => { c.fillStyle = '#17181b'; c.fillRect(0, 0, 640, 250); c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = `800 92px ${FONT}`; c.fillText(v.nom[L][0], 320, 120); c.fillStyle = '#ffd28a'; c.font = `600 54px ${FONT}`; c.fillText(v.nom[L][1], 320, 200); t.needsUpdate = true; }; ecrire(); return { id, o, e, pan, ecrire }; });
  // les trajets : un arc par changement de ville
  const N = 90, trajets = []; ETAPES_VILLES.forEach((b, i) => { const a = ETAPES_VILLES[i - 1]; if (!a || a === b) return; const [ax, az] = VILLES[a].p, [bx, bz] = VILLES[b].p, d = Math.hypot(bx - ax, bz - az), k = trajets.length === 1 ? .16 : .1, c = new T.QuadraticBezierCurve3(new T.Vector3(ax, SOL + .05, az), new T.Vector3((ax + bx) / 2 + (bz - az) * k, SOL + d * .5, (az + bz) / 2 - (bx - ax) * k), new T.Vector3(bx, SOL + .05, bz)), m = new T.Mesh(new T.TubeGeometry(c, N, .032, 10), std(['#e2452f', '#1f6f5b', '#2563eb'][trajets.length % 3], .5)); m.castShadow = true; g.add(m); trajets.push({ i, c, m }); });
  const av = avion(); g.add(av); const P = new T.Vector3(), Q = new T.Vector3();
  const maj = (p, s) => {
    const poids = id => ETAPES_VILLES.reduce((m, v, i) => v === id ? Math.max(m, 1 - doux(.35, .85, Math.abs(p - premier - 1 - i))) : m, 0), fin = premier + ETAPES_VILLES.length, k = Math.min(1 - doux(.2, .8, premier - p), 1 - doux(.25, .8, p - fin)); g.visible = k > .002; if (!g.visible) return; g.position.y = -(1 - rebond(k)) * 3.2;
    const ens = 1 - doux(.15, .75, Math.abs(p - premier)), cible = ETAPES_VILLES[Math.round(p) - premier - 1]; av.visible = false;
    for (const v of V) { v.e.userData.vivre(s, v.id === cible ? 1 : .15); const w = poids(v.id); v.pan.scale.setScalar(Math.max(.001, .82 * w, 1.6 * ens)); v.pan.visible = w > .01 || ens > .01; v.pan.position.y = mix(.92, 1.2, ens); }
    trajets.forEach(({ i, c, m }, j) => { const q = doux(.12, .88, p - (premier + i)), e = p <= premier ? doux(.42 - j * .1, .02, premier - p) : ens; const f = Math.max(q, e); m.visible = f > .004; m.geometry.setDrawRange(0, Math.floor(N * f) * 60);
      // une fois le trajet fini, la ligne se pose sur la carte
      const h = Math.max(ens, 1 - doux(.8, 1, p - (premier + i)), .012); m.scale.y = h; m.position.y = (SOL + .05) * (1 - h) - .02 * (1 - h); if (q > .004 && q < .996) { av.visible = true; c.getPointAt(q, P); c.getTangentAt(q, Q); av.position.copy(P); av.position.y = m.position.y + P.y * h + .1; Q.y *= h; g.updateWorldMatrix(true, false); av.lookAt(Q.add(av.position).applyMatrix4(g.matrixWorld)); av.scale.setScalar(1.5 * Math.min(1, q * 8, (1 - q) * 8)); } });
    bat.position.set(-4.7 + Math.sin(s * .12) * .5, .26 + Math.sin(s * 1.6) * .012, -.9); bat.rotation.set(Math.sin(s * 1.3) * .06, .25, 0);
  };
  return { maj, langue: l => { L = l; V.forEach(v => v.ecrire()); } };
}
