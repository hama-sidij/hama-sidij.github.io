// La ville miniature : maisons, palmier, lumières aux fenêtres.
import * as T from 'three';
import { std, boite, pose, boule, tube } from './objets.js';
/* ---- la rue ---- */
export function maison(w, h, d, c, porte, etage) {
  const g = new T.Group(), mur = std(c, .92), blanc = std('#fbf6ec', .85), bois = std(porte, .6); pose(g, boite(w, h, d, .03, mur), 0, h / 2); pose(g, boite(w + .1, .1, d + .1, .03, blanc), 0, h); for (const [x, z, a, b] of [[0, d / 2, w + .06, .07], [0, -d / 2, w + .06, .07], [-w / 2, 0, .07, d], [w / 2, 0, .07, d]]) pose(g, boite(a, .22, b, .02, mur), x, h + .13, z);
  const arche = (l, H, m, x, y, z) => { const s = new T.Shape(); s.moveTo(-l / 2, 0); s.lineTo(l / 2, 0); s.lineTo(l / 2, H - l / 2); s.absarc(0, H - l / 2, l / 2, 0, Math.PI); s.lineTo(-l / 2, 0); const o = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .03, bevelEnabled: false, curveSegments: 20 }), m); o.receiveShadow = true; pose(g, o, x, y, z); };
  arche(.62, 1.16, blanc, -w * .2, 0, d / 2); arche(.48, 1.08, bois, -w * .2, 0, d / 2 + .012); pose(g, boule(.022, std('#e3b04a', .3, 1), 12), -w * .2 + .16, .52, d / 2 + .05);
  const v = new T.MeshStandardMaterial({ color: '#3b4a5c', roughness: .15, metalness: .2, emissive: '#ffc66e', emissiveIntensity: 0 }); g.userData.vitre = v; const fen = (x, y) => { pose(g, boite(.46, .54, .04, .01, blanc), x, y, d / 2 + .01); pose(g, boite(.36, .44, .04, .008, v), x, y, d / 2 + .02); pose(g, boite(.025, .44, .05, .004, blanc), x, y, d / 2 + .022); pose(g, boite(.54, .05, .1, .01, blanc), x, y - .29, d / 2 + .04); };
  fen(w * .24, .82); if (etage) { fen(-w * .2, 1.78); fen(w * .24, 1.78); } return g;
}
export function palmier() {
  const g = new T.Group(), t = std('#a97c50', .95), f = std('#4f9560', .7, 0, { side: 2 }); g.add(tube([[0, 0, 0], [.05, .8, 0], [.02, 1.7, 0], [.12, 2.5, 0]], .075, t)); for (let i = 0; i < 11; i++) { const r = new T.Mesh(new T.TorusGeometry(.082, .012, 6, 18), t); r.rotation.x = Math.PI / 2; r.position.set(.04 + Math.sin(i * .3) * .012, .2 + i * .21, 0); g.add(r); }
  for (let i = 0; i < 11; i++) { const q = new T.PlaneGeometry(1, .3, 14, 2), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j) + .5, z = p.getY(j) / .15; p.setXYZ(j, x, x * .42 - x * x * .95 - Math.abs(z) * .07, z * .15 * Math.sin(Math.PI * Math.min(1, x * .92 + .08)) ** .7); } q.computeVertexNormals(); const m = new T.Mesh(q, f); m.castShadow = true; m.position.set(.12, 2.5, 0); m.rotation.y = i * 2.4; m.scale.setScalar(.85 + (i % 3) * .12); g.add(m); } return g;
}
