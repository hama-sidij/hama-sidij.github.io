// L'accueil : les points écrivent le nom, deviennent le visage, puis les couches d'une application, puis le premier téléphone.
import * as T from 'three';
import { lis, hasard, degrade, signature } from './points.js';
const N = 250, D = 9.2, L = 4;                                                // points par ligne, distance à la caméra, largeur du portrait
export async function portrait(racine, arriere, cam) {   // racine et arriere : ce qui reste collé à la caméra, devant et derrière les couches
  const im = new Image(); im.src = 'vitrine/portrait-buste.webp'; await im.decode(); const NH = im.height, c = document.createElement('canvas'); c.width = N; c.height = NH;
  const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(im, 0, 0, N, NH); const X = k.getImageData(0, 0, N, NH).data, haut = L * NH / N;
  // le relief suit une image adoucie : les détails fins (lunettes, yeux) ne dispersent pas les points
  const lu = (x, y) => { let s = 0, n = 0; for (let j = Math.max(0, y - 3); j <= Math.min(NH - 1, y + 3); j++) for (let i = Math.max(0, x - 3); i <= Math.min(N - 1, x + 3); i++) { const o = (j * N + i) * 4; if (X[o + 3] < 130) continue; s += X[o] * .3 + X[o + 1] * .59 + X[o + 2] * .11; n++; } return s / n / 255; };
  const nuit = new T.Color('#101a4a'), q = new T.Color(), P = [], C = [], A = [], U = [], G = [], al = hasard(7);
  for (let y = 0; y < NH; y++) for (let x = 0; x < N; x++) { const o = (y * N + x) * 4; if (X[o + 3] < 130) continue; const l = (X[o] * .3 + X[o + 1] * .59 + X[o + 2] * .11) / 255, u = x / N, v = y / NH, e = Math.min(1, l / .92) ** .9, g = (u - .18) * 1.05 + (v - .1) * .35;
    degrade(q, g).lerp(nuit, (1 - e) ** 2.4 * .5); P.push((u - .5) * L, (.5 - v) * haut, (lu(x, y) - .4) * .4); C.push(q.r, q.g, q.b); A.push(.42 + .82 * (1 - e)); U.push(u - .5, .5 - v, al()); G.push(g); }
  // quelques points s'envolent sur le bord
  for (let i = 0, n = A.length; i < 1500; i++) { const j = al() * n | 0; if (P[j * 3] < .5) continue; const d = al() ** 2 * 2.2; P.push(P[j * 3] + d * 1.1, P[j * 3 + 1] + d * .55 * (al() + .1), P[j * 3 + 2] + (al() - .5) * d); C.push(C[j * 3], C[j * 3 + 1], C[j * 3 + 2]); A.push(.55 * (1 - d / 2.6)); U.push(al() - .5, al() - .5, al()); G.push(G[j]); }
  // chaque point reçoit sa place dans le nom et sur une couche ; les couleurs restent rangées de gauche à droite
  const n = A.length, rang = [...G.keys()].sort((a, b) => G[a] - G[b]), nom = new Float32Array(n * 2), rab = new Float32Array(n * 3); signature(n).forEach((p, i) => nom.set(p, rang[i] * 2));
  rang.forEach((r, i) => { const c = Math.min(2, i / n * 3 | 0); rab.set([(i / n * 3 - c) * .8 - .4 + (al() - .5) * .2, al() - .5, 2 - c], r * 3); });
  const geo = new T.BufferGeometry(); for (const [a, t, s] of [['position', P, 3], ['teinte', C, 3], ['taille', A, 1], ['uvh', U, 3], ['nom', nom, 2], ['rab', rab, 3]]) geo.setAttribute(a, new T.BufferAttribute(t instanceof Float32Array ? t : new Float32Array(t), s));
  const V4 = () => ({ value: new T.Vector4(0, 0, 1, 1) }), F = v => ({ value: v });
  const u = { px: F(1), s: F(0), a: F(0), b: F(0), n: F(0), f: F(0), fin: F(1), onde: F(9), m: { value: new T.Vector2(99, 99) }, but: V4(), tn: V4(), o: F(1), cache: F(0), pm: { value: new T.Matrix4() }, cou: { value: [0, 1, 2].map(() => new T.Vector3(1, 1, 0)) } };
  const points = new T.Points(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, vertexShader: `uniform float px,s,a,b,n,f,fin,onde,cache;uniform vec2 m;uniform vec4 but,tn;uniform mat4 pm;uniform vec3 cou[3];attribute float taille;attribute vec3 teinte,uvh,rab;attribute vec2 nom;varying vec4 vT;
    void main(){float h=uvh.z,h2=fract(sin(uvh.x*127.1+uvh.y*311.7)*437.58),h3=fract(sin(uvh.x*269.5+uvh.y*183.3)*437.58);vec3 al=vec3(h2-.5,h3-.5,h-.3);
    // 1. le nom, écrit de gauche à droite
    float w=(nom.x+.5)*.62+h*.06,e0=smoothstep(w,w+.32,a);vec3 p=mix(vec3(tn.xy+(vec2(nom.x+.12+h2*.25,nom.y+(h3-.5)*.5))*tn.z,(h-.4)*3.),vec3(tn.xy+nom*tn.z,0.),e0);
    // 2. le visage : il respire, suit la souris, et une vague le traverse
    float e1=smoothstep(h*.35,h*.35+.65,b),vis=e1*(1.-smoothstep(0.,.3,n));vec3 v=position;v.z+=sin(s*1.3+v.x*2.+v.y*1.5)*.03;
    vec2 d=v.xy-m;float g=exp(-dot(d,d)*4.)*vis;v.xy+=d*g*.1;v.z+=g*.55;float r=length(v.xy-vec2(0.,.5))-onde*3.2;v.z+=exp(-r*r*9.)*.5*max(0.,1.-onde)*vis;
    p=mix(p,v,e1)+al*sin(e1*3.1416)*.9;
    // 3. les couches d'une application : chaque point rejoint la sienne
    float e2=smoothstep(h*.35,h*.35+.65,n);vec3 K=rab.z<.5?cou[0]:rab.z<1.5?cou[1]:cou[2];
    p=mix(p,(pm*vec4(rab.xy*K.xy,K.z,1.)).xyz,e2)+al*sin(e2*3.1416)*1.1;
    // 4. le premier téléphone
    float e3=smoothstep(h*.35,h*.35+.65,f);p=mix(p,vec3(but.xy+(vec2(h2,h3)-.5)*but.zw,0.),e3)+al*sin(e3*3.1416)*1.3;
    float net=e2*(1.-e3);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*mix(mix(fin,taille,e1),fin*1.15,net)*(1.+g*.5)/-q.z;
    vT=vec4(teinte,(1.-cache*e2)*mix(smoothstep(w-.06,w+.1,a),1.,e1));}`, fragmentShader: `uniform float o;varying vec4 vT;void main(){float k=smoothstep(.5,.4,length(gl_PointCoord-.5))*o*vT.a;if(k<.02)discard;gl_FragColor=vec4(vT.rgb,k);
    #include <colorspace_fragment>
    }` })); points.frustumCulled = false; points.renderOrder = 6;
  // le fond clair de l'accueil
  const uf = { o: { value: 1 }, r: { value: 1.6 }, sens: { value: 1 }, A: { value: new T.Color('#fbf6f0') }, B: { value: new T.Color('#e3edfb') } }, fond = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: uf, transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xy;gl_Position=vec4(position.xy,.99,1.);}', fragmentShader: `uniform float o,r,sens;uniform vec3 A,B;varying vec2 v;void main(){vec2 d=vec2(.906,-.423);float k=dot(v*vec2(r*sens,1.),d)/(r*.906+.423)*.5+.5;gl_FragColor=vec4(mix(A,B,smoothstep(.2,1.,k)),o);
    #include <colorspace_fragment>
    }` })); fond.frustumCulled = false; fond.renderOrder = 5;
  racine.add(points); arriere.add(fond); const v = new T.Vector3(); let te = 0, pos = new T.Vector2(), ech = 1, VH = 1, VL = 1, mi = new T.Matrix4();
  return {
    // place : R = largeur / hauteur, b = bas du texte sur téléphone (0 à 1), px = hauteur en points d'écran
    placer({ R, tan, haut: h, b, px, dpr, sens }) { VH = D * tan; VL = VH * R; if (h) { const libre = VH * (1 - b); ech = Math.max(VL * 1.49 / L, libre * 1.02 / haut); pos.set(0, VH * (.5 - b) - haut * ech / 2 - VH * .012); } else { ech = VH * .243 * Math.min(1, .55 + R * .3); pos.set(VL * (R < 1.45 ? .29 : .262) * sens, Math.min(-VH * .075, haut * ech / 2 - VH * .535)); }
      points.position.set(pos.x, pos.y, -D); points.scale.setScalar(ech); u.px.value = px / tan * L * ech / N * 1.12; u.fin.value = (h ? 1.75 : 2.3) * dpr * D / u.px.value; uf.r.value = R; uf.sens.value = sens;
      u.tn.value.set(-pos.x / ech, (VH * .02 - pos.y) / ech, Math.min(VL * .88, VH * 1.5) / ech, 0); },
    // le premier téléphone, vu de la caméra : c'est là que les points se rassemblent
    viser(o, h) { o.getWorldPosition(v).applyMatrix4(cam.matrixWorldInverse); const k = D / Math.max(1, -v.z) / ech; u.but.value.set(v.x * k - pos.x / ech, v.y * k - pos.y / ech, h * .46 * k, h * .96 * k); },
    onde() { if (u.onde.value > 1) u.onde.value = 0; }, // les couches affichées : leur taille, leur écart et leur place
    couches({ g, C, w, h, N }, k) { points.updateMatrixWorld(); u.pm.value.multiplyMatrices(mi.copy(points.matrixWorld).invert(), g.matrixWorld); u.cou.value.forEach((v, i) => v.set(w, h, C[Math.min(N - 1, i)].g.position.z)); u.cache.value = k; },
    sauter(t) { te = Math.max(te, t); },
    opaque: () => fond.visible && uf.o.value >= 1,
    maj(dt, s, p, vite, x, y, px, py) { const la = p < 1.98; points.visible = fond.visible = la; if (!la) { te = 9; return; } te = Math.min(9, te + dt * vite); u.a.value = lis(0, 1.9, te) * .5 + Math.min(1, te / 1.9) * .5; u.b.value = lis(2.35, 4.1, te); u.s.value = s; u.n.value = lis(.06, .74, p); u.f.value = lis(1.16, 1.8, p); u.o.value = 1 - lis(1.52, 1.84, p); uf.o.value = 1 - lis(1.26, 1.66, p); u.onde.value += dt / 1.1;
      if (x || y) u.m.value.set((x * VL - pos.x) / ech, (-y * VH - pos.y) / ech); const t = u.b.value * (1 - lis(.1, .7, p)); points.rotation.set(py * .28 * t, (px * .64 + Math.sin(s * .5) * .05) * t, 0); }
  };
}
