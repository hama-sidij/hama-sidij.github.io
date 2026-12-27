// De petits personnages en forme de pion, pour les histoires.
import * as T from 'three';
import { std, pose, boule, tour, tube, boite, cyl } from './objets.js';
export function personne({ corps, peau = '#b07b52', casquette, blouse, cheveux = '#2a2320' }) {
  const g = new T.Group(), c = std(corps, .6), p = std(peau, .6), n = std('#1b1b1f', .4);
  pose(g, tour([[0, 0], [.27, 0], [.29, .03], [.28, .2], [.22, .5], [.19, .72], [.12, .82], [0, .84]], c, 48));
  if (blouse) { pose(g, tour([[.285, .02], [.3, .05], [.292, .2], [.232, .5], [.2, .7], [.135, .805]], std('#fdfcf8', .7, 0, { side: 2 }), 48)); pose(g, boite(.07, .56, .02, .008, c), 0, .42, .258).rotation.x = -.17; g.add(tube([[-.1, .8, .1], [-.13, .66, .19], [0, .5, .255], [.13, .66, .19], [.1, .8, .1]], .014, n, 40)); const d = cyl(.035, .035, .02, std('#d5d8dc', .2, 1), 20); d.rotation.x = Math.PI / 2; pose(g, d, 0, .49, .27); }
  const t = new T.Group(); pose(t, boule(.2, p)); for (const x of [-.068, .068]) pose(t, boule(.02, n, 12), x, .02, .188); const s = new T.Mesh(new T.TorusGeometry(.055, .009, 8, 20, Math.PI), n); s.rotation.z = Math.PI; pose(t, s, 0, -.045, .186);
  if (casquette) { const k = std(casquette, .5); const h = new T.Mesh(new T.SphereGeometry(.212, 32, 14, 0, 6.2832, 0, 1.32), k); h.castShadow = true; pose(t, h, 0, .02); const v = cyl(.15, .15, .022, k, 32); v.scale.z = .8; pose(t, v, 0, .075, .17); } else { const h = new T.Mesh(new T.SphereGeometry(.21, 32, 14, 0, 6.2832, 0, 1.25), std(cheveux, .85)); h.castShadow = true; h.rotation.x = -.28; pose(t, h, 0, .015, -.012); }
  pose(g, t, 0, 1); g.userData.tete = t; return g;
}
