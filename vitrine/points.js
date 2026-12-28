// Les points : la signature en pixels, et les nuages qui s'assemblent (carte, carte de visite).
import * as T from 'three';
import { signer } from '../bureau/signature.js';
export const lis = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const hasard = g => { g = g * 16807 % 2147483647; return () => (g = g * 16807 % 2147483647) / 2147483647; };
export const COULEURS = ['#ff7a3d', '#ee4f86', '#8b4df0', '#3a6df2', '#0aa7c9'].map(x => new T.Color(x));
export const degrade = (q, x) => { x = Math.min(.9999, Math.max(0, x)) * 4; return q.lerpColors(COULEURS[x | 0], COULEURS[(x | 0) + 1], x % 1); };
// n places prises sur la signature, de gauche à droite : x de -0,5 à 0,5 et y à la même échelle
export function signature(n) {
  const c = document.createElement('canvas'); c.width = 1263; c.height = 240; signer(c, { encre: '#000', paraphe: '#000', fixe: true }); c.stop?.();
  const W = c.width, d = c.getContext('2d').getImageData(0, 0, W, c.height).data, l = [], r = hasard(11), o = []; let g = W, h = 0;
  for (let x = 0; x < W; x++) for (let y = 0; y < c.height; y++) if (d[(y * W + x) * 4 + 3] > 110) { l.push([x, y]); g = Math.min(g, x); h = x; }
  for (let i = 0; i < n; i++) { const [x, y] = l[Math.min(l.length - 1, (i + r()) / n * l.length | 0)]; o.push([(x + r() - (g + h) / 2) / (h - g), (c.height * .52 - y - r()) / (h - g)]); }
  return o;
}
// un nuage de points du monde 3D : chaque point part de « depart » et arrive à sa place quand k dépasse son heure
export function nuage({ places, couleurs, heures, departs, taille, garde = 0, profond = true }) {
  const n = heures.length, geo = new T.BufferGeometry(); for (const [k, v, s] of [['position', places, 3], ['teinte', couleurs, 3], ['depart', departs, 3], ['heure', heures, 1]]) geo.setAttribute(k, new T.Float32BufferAttribute(v, s));
  const u = { k: { value: 0 }, px: { value: 1 }, garde: { value: garde }, o: { value: 1 } }, m = new T.Points(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: profond, vertexShader: `uniform float k,px,garde,o;attribute vec3 teinte,depart;attribute float heure;varying vec4 vT;
    void main(){float e=smoothstep(heure*.7,heure*.7+.3,k),t=smoothstep(heure*.7-.05,heure*.7+.1,k);vec3 p=position+depart*(1.-e);p.y+=sin(e*3.1416)*.25*length(depart)*.2;
    vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*${taille.toFixed(4)}/max(${(taille * 90).toFixed(2)},-v.z);vT=vec4(teinte,t*max(garde,1.-step(.9999,e))*o);}`, fragmentShader: `varying vec4 vT;void main(){float a=smoothstep(.5,.38,length(gl_PointCoord-.5))*vT.a;if(a<.02)discard;gl_FragColor=vec4(vT.rgb,a);
    #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = 4; m.raycast = () => {}; m.userData = { n, u }; return m;
}
