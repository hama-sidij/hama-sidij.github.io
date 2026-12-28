// Le studio partagé par la vitrine et la page Medinaty : mur, sol, lumières douces.
import * as T from 'three';
import { std, mix } from './objets.js';
export function studio(ren, mobile) {
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFShadowMap; ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = 1.2;
  const scene = new T.Scene(), fond = new T.Color(); scene.background = fond;
  { const s = new T.Scene(); s.background = new T.Color('#c4beb6'); for (const [x, y, z, w, h, c, i] of [[0, 8, 0, 14, 10, '#fff', 1.5], [-9, 3, 4, 2.4, 9, '#fff6ea', 6], [9, 3, 3, 1.6, 9, '#fff', 4], [-3, 5, 9, 5, 1, '#fff', 2.2], [0, -6, 4, 16, 10, '#efe2d0', .9]]) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); } const p = new T.PMREMGenerator(ren); scene.environment = p.fromScene(s, .012).texture; p.dispose(); }
  const mSol = std('#fff', .95, 0, { side: 2, dithering: true });
  { const L = [[46, 0]]; for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI / 2; L.push([-5 - Math.sin(a) * 4, 4 - Math.cos(a) * 4]); } L.push([-9, 34]); const v = [], ix = [], g = new T.BufferGeometry(); L.forEach(([z, y]) => v.push(-70, y, z, 100, y, z)); for (let i = 0; i < L.length - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, mSol); m.receiveShadow = true; scene.add(m); }
  // plusieurs lampes côte à côte : l'ombre devient douce en s'éloignant de l'objet
  const ambiance = new T.HemisphereLight('#fffaf3', '#dccbb6', .8), NL = mobile ? 2 : 4, lampes = Array.from({ length: NL }, (_, i) => { const a = i / NL * 6.283 + .6, l = new T.DirectionalLight('#fff1df', 2.3 / NL); l.userData.d = new T.Vector3(-6 + Math.cos(a) * .62, 9.4, 6.4 + Math.sin(a) * .62); l.castShadow = true; l.shadow.mapSize.setScalar(1536); Object.assign(l.shadow.camera, { left: -7.5, right: 7.5, top: 7, bottom: -6, near: 1, far: 30 }); l.shadow.bias = -.0006; l.shadow.normalBias = .02; l.shadow.radius = 5; scene.add(l, l.target); return l; }); scene.add(ambiance);
  const eclairer = k => { ambiance.intensity = mix(.1, .8, k); lampes.forEach(l => l.intensity = mix(.02, 2.3 / NL, k)); scene.environmentIntensity = mix(.05, .55, k); }; eclairer(1);
  return { scene, eclairer, lampes, teindre: c => { mSol.color.copy(c); fond.copy(c); }, suivre: x => lampes.forEach(l => { l.target.position.set(x, 0, 0); l.position.copy(l.userData.d); l.position.x += x; }), alleger: () => lampes.forEach((l, i) => { if (i) l.castShadow = false; }) };
}

// La finesse de l'image. Au départ, celle de l'écran (jusqu'à 3 points par pixel sur téléphone). Si l'appareil a du mal, on baisse d'un cran.
// Si baisser ne change rien (un iPhone en économie d'énergie reste à 30 images par seconde), on rend toute la finesse et on n'y touche plus.
export function finesse(mobile, alleger, changer) {
  let cran = 0, essai = 0, fini = false, der = 0, T50 = [];
  return {
    ratio(l, h) { const d = devicePixelRatio || 1, max = mobile ? Math.min(d, 3, Math.max(2, Math.sqrt(4e6 / (l * h)))) : Math.min(d, 2); return cran ? mobile ? Math.min(max, cran > 1 ? 1.5 : 2) : max * (cran > 1 ? .55 : .75) : max; },
    cran: () => cran,
    mesurer(ms, actif) {
      const d = ms - der; der = ms; if (fini || !actif || d > 250) return; if (T50.push(d) < 50) return;
      const m = T50.sort((a, b) => a - b)[25]; T50 = [];
      if (essai && m > essai * .85) { cran = 0; fini = true; changer(); return; }
      essai = 0; if (m > 27 && cran < 2) { essai = m; if (++cran === 2) alleger(); changer(); }
    }
  };
}
