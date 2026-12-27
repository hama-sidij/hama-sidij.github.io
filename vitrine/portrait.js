// L'accueil : un portrait fait de points, qui s'assemble, réagit à la souris, puis devient le premier téléphone.
import * as T from 'three';
const N = 190, D = 9.2, L = 4;                                                // points par ligne, distance à la caméra, largeur du portrait
const lis = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export async function portrait(cam) {
  const im = new Image(); im.src = 'vitrine/portrait.webp'; await im.decode(); const NH = im.height, c = document.createElement('canvas'); c.width = N; c.height = NH;
  const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(im, 0, 0, N, NH); const X = k.getImageData(0, 0, N, NH).data, haut = L * NH / N;
  const G = ['#ff7a3d', '#ee4f86', '#8b4df0', '#3a6df2', '#0aa7c9'].map(x => new T.Color(x)), nuit = new T.Color('#101a4a'), q = new T.Color(), P = [], C = [], A = [], U = []; let g0 = 7; const al = () => (g0 = g0 * 16807 % 2147483647) / 2147483647; al(); al();
  for (let y = 0; y < NH; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4; if (X[o + 3] < 130) continue; const l = (X[o] * .3 + X[o + 1] * .59 + X[o + 2] * .11) / 255, u = x / N, v = y / NH, e = Math.min(1, l / .92) ** .9, g = Math.min(.999, Math.max(0, (u - .18) * 1.05 + (v - .1) * .35)) * 4;
    q.lerpColors(G[g | 0], G[(g | 0) + 1], g % 1).lerp(nuit, (1 - e) ** 2.4 * .5); P.push((u - .5) * L, (.5 - v) * haut, (l - .4) * .55); C.push(q.r, q.g, q.b); A.push(.42 + .82 * (1 - e)); U.push(u - .5, .5 - v, al()); }
  // quelques points s'envolent sur le bord
  for (let i = 0, n = A.length; i < 1500; i++) { const j = al() * n | 0; if (P[j * 3] < .5) continue; const d = al() ** 2 * 2.2; P.push(P[j * 3] + d * 1.1, P[j * 3 + 1] + d * .55 * (al() + .1), P[j * 3 + 2] + (al() - .5) * d); C.push(C[j * 3], C[j * 3 + 1], C[j * 3 + 2]); A.push(.55 * (1 - d / 2.6)); U.push(al() - .5, al() - .5, al()); }
  const geo = new T.BufferGeometry(); for (const [n, t, s] of [['position', P, 3], ['teinte', C, 3], ['taille', A, 1], ['uvh', U, 3]]) geo.setAttribute(n, new T.Float32BufferAttribute(t, s));
  const u = { px: { value: 1 }, s: { value: 0 }, a: { value: 0 }, f: { value: 0 }, onde: { value: 9 }, m: { value: new T.Vector2(99, 99) }, but: { value: new T.Vector4(0, 0, 1, 2) }, o: { value: 1 } };
  const points = new T.Points(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: `uniform float px,s,a,f,onde;uniform vec2 m;uniform vec4 but;attribute float taille;attribute vec3 teinte,uvh;varying vec3 vT;
    void main(){float h=uvh.z,h2=fract(sin(uvh.x*127.1+uvh.y*311.7)*437.58),h3=fract(sin(uvh.x*269.5+uvh.y*183.3)*437.58);vec3 p=position;
    p=mix(vec3((h-.5)*9.,(h2-.5)*6.,(h3-.5)*5.),p,smoothstep(h*.6,h*.6+.4,a));p.z+=sin(s*1.3+p.x*2.+p.y*1.5)*.03;
    vec2 d=p.xy-m;float g=exp(-dot(d,d)*4.);p.xy+=d*g*.1;p.z+=g*.55;
    float r=length(p.xy-vec2(0.,.5))-onde*3.2;p.z+=exp(-r*r*9.)*.5*max(0.,1.-onde);
    float e=smoothstep(h*.35,h*.35+.65,f);p=mix(p,vec3(but.xy+(vec2(h2,h3)-.5)*but.zw,0.),e)+vec3(h2-.5,h3-.5,h-.3)*sin(e*3.1416)*1.3;
    vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=px*taille*(1.+g*.5)/-v.z;vT=teinte;}`, fragmentShader: `uniform float o;varying vec3 vT;void main(){float k=smoothstep(.5,.4,length(gl_PointCoord-.5))*o;if(k<.02)discard;gl_FragColor=vec4(vT,k);
    #include <colorspace_fragment>
    }` })); points.frustumCulled = false; points.renderOrder = 6;
  // le fond clair de l'accueil
  const uf = { o: { value: 1 }, r: { value: 1.6 }, sens: { value: 1 }, A: { value: new T.Color('#fbf6f0') }, B: { value: new T.Color('#e3edfb') } }, fond = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: uf, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.99,1.);}', fragmentShader: `uniform float o,r,sens;uniform vec3 A,B;varying vec2 v;void main(){vec2 d=vec2(.906,-.423);float k=dot(v*vec2(r*sens,1.),d)/(r*.906+.423)*.5+.5;gl_FragColor=vec4(mix(A,B,smoothstep(.2,1.,k)),o);
    #include <colorspace_fragment>
    }` })); fond.frustumCulled = false; fond.renderOrder = 5;
  cam.add(points, fond); const v = new T.Vector3(); let ne = 0, pos = new T.Vector2(), ech = 1, VH = 1, VL = 1;
  return {
    // place : R = largeur / hauteur, b = bas du texte sur téléphone (0 à 1), px = hauteur en points d'écran
    placer({ R, tan, haut: h, b, px, sens }) { VH = D * tan; VL = VH * R; if (h) { const libre = VH * (1 - b); ech = Math.max(VL * 1.49 / L, libre * 1.02 / haut); pos.set(0, VH * (.5 - b) - haut * ech / 2 - VH * .012); } else { ech = VH * .243 * Math.min(1, .55 + R * .3); pos.set(VL * (R < 1.45 ? .29 : .262) * sens, Math.min(-VH * .075, haut * ech / 2 - VH * .5)); }
      points.position.set(pos.x, pos.y, -D); points.scale.setScalar(ech); u.px.value = px / tan * L * ech / N * 1.12; uf.r.value = R; uf.sens.value = sens; },
    // le premier téléphone, vu de la caméra : c'est là que les points se rassemblent
    viser(o, h) { o.getWorldPosition(v).applyMatrix4(cam.matrixWorldInverse); const k = D / Math.max(1, -v.z) / ech; u.but.value.set(v.x * k - pos.x / ech, v.y * k - pos.y / ech, h * .46 * k, h * .96 * k); },
    onde() { if (u.onde.value > 1) u.onde.value = 0; },
    maj(dt, s, p, pret, x, y, px, py) { const la = p < .98; points.visible = fond.visible = la; if (!la) return; if (pret) ne = Math.min(1, ne + dt / 2); u.a.value = ne; u.s.value = s; u.f.value = lis(.04, .78, p); u.o.value = (1 - lis(.5, .82, p)) * (.3 + .7 * lis(0, .35, ne)); uf.o.value = 1 - lis(.1, .55, p); u.onde.value += dt / 1.1;
      if (x || y) u.m.value.set((x * VL - pos.x) / ech, (-y * VH - pos.y) / ech); points.rotation.set(py * .28, px * .64 + Math.sin(s * .5) * .05, 0); }
  };
}
