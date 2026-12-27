// Le bureau en 3D. Unité : 1 = environ 10 cm. Le plateau est à y = 0.
import CODE from './code.js';
import { PHOTO, t as texte } from './data.js';
import { signer } from './signature.js';

export async function creer(T, canvas, { fond, echelle, surClic, ouvert, auTel }) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, 1.75);
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(34, 1, .1, 80); S.background = new T.Color('#1b1c20');

  /* ---- outils ---- */
  const std = (color, roughness = .6, metalness = 0, o = {}) => new T.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const pose = (m, x = 0, y = 0, z = 0, p = S) => { m.position.set(x, y, z); p.add(m); m.traverse(o => { if (o.isMesh) { o.castShadow ??= true; o.castShadow = o.userData.ombre !== false; o.receiveShadow = true; } }); return m; };
  const rond = (w, h, a) => { const s = new T.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + a, -y); s.lineTo(x - a, -y); s.absarc(x - a, -y + a, a, -Math.PI / 2, 0); s.lineTo(x, y - a); s.absarc(x - a, y - a, a, 0, Math.PI / 2); s.lineTo(-x + a, y); s.absarc(-x + a, y - a, a, Math.PI / 2, Math.PI); s.lineTo(-x, -y + a); s.absarc(-x + a, -y + a, a, Math.PI, Math.PI * 1.5); return s; };
  // plaque arrondie posée à plat, de y = 0 à y = h
  const plaque = (w, d, h, a, mat, b = Math.min(.02, h / 3)) => { const g = new T.ExtrudeGeometry(rond(w - 2 * b, d - 2 * b, Math.max(.001, a - b)), { depth: h - 2 * b, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 8 }); g.translate(0, 0, b); g.rotateX(-Math.PI / 2); return new T.Mesh(g, mat); };
  const plan = (forme, w, h, mat, y0 = -h / 2) => { const g = new T.ShapeGeometry(forme, 24), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + .5, (p.getY(i) - y0) / h); return new T.Mesh(g, mat); };
  const toile = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const cyl = (a, b, h, mat, n = 40) => { const m = new T.Mesh(new T.CylinderGeometry(a, b, h, n), mat); m.geometry.translate(0, h / 2, 0); return m; };
  const tour = (pts, mat) => new T.Mesh(new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(...p))).getPoints(48), 48), mat);
  const image = (u, essais = 2) => new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = e => essais ? setTimeout(() => image(u, essais - 1).then(ok, non), 500) : non(e); i.src = u; });
  const V3 = (...a) => new T.Vector3(...a);
  let graine = 7; const alea = () => (graine = graine * 16807 % 2147483647) / 2147483647;

  /* ---- reflets ---- */
  // la vraie photo de la pièce, en petit, se reflète dans l'aluminium et le verre
  { const t = new T.Texture(await image('bureau/decor/reflets.webp')); t.mapping = T.EquirectangularReflectionMapping; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; const pm = new T.PMREMGenerator(r); S.environment = pm.fromEquirectangular(t).texture; S.environmentRotation.set(0, Math.PI * 4 / 3, 0); pm.dispose(); t.dispose(); }

  /* ---- la pièce : photo et textures CC0 de Poly Haven ---- */
  const tex = async (n, x, y, couleur) => { const t = new T.Texture(await image(`bureau/decor/${n}.webp`)); if (couleur) t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(x, y); t.anisotropy = 8; t.needsUpdate = true; return t; };
  const trio = async (n, x, y) => { const [map, normalMap, roughnessMap] = await Promise.all([tex(n + '-c', x, y, 1), tex(n + '-n', x, y), tex(n + '-r', x, y)]); return { map, normalMap, roughnessMap }; };
  const [photoP, mB, mL, binL] = await Promise.all([image('bureau/decor/piece.webp'), trio('bois', 1, 1), trio('lampe', 1, 1), import('./decor/lampe.js').then(m => Uint8Array.from(atob(m.default), c => c.charCodeAt()).buffer)]);
  // le fond : un morceau de sphère (150 x 100 degrés) qui suit presque la caméra
  const piece = (() => { const nx = 48, ny = 32, a = [], uv = [], id = [], rad = Math.PI / 180; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const h = (-75 + 150 * i / nx) * rad, v = (-50 + 100 * j / ny) * rad; a.push(30 * Math.sin(h) * Math.cos(v), 30 * Math.sin(v), -30 * Math.cos(h) * Math.cos(v)); uv.push(i / nx, j / ny); if (i < nx && j < ny) { const k = j * (nx + 1) + i; id.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); const t = new T.Texture(photoP); t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true;
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ map: t, toneMapped: false, depthTest: false, depthWrite: false })); m.renderOrder = -10; m.frustumCulled = false; S.add(m); return m; })();
  const table = plaque(26, 7.2, .34, .06, std('#d0b196', .85, 0, { ...mB, normalScale: new T.Vector2(.7, .7), envMapIntensity: .9 }), .03);
  { const p = table.geometry.attributes.position, u = table.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / 7.6 + .3, (p.getZ(i) + p.getY(i)) / 7.6 + .5); }
  pose(table, 0, -.34, .25);
  // une ombre douce au contact de la table, sous chaque objet
  const flou = toile(128, 128, g => { g.shadowColor = '#000'; g.shadowBlur = 30; g.shadowOffsetX = 300; g.fillStyle = '#000'; g.fillRect(-268, 32, 64, 64); });
  const contact = (x, z, w, d, op = .75, ry = 0) => { const m = new T.Mesh(new T.PlaneGeometry(w * 1.9, d * 1.9), new T.MeshBasicMaterial({ map: flou, color: '#000', transparent: true, opacity: op, depthWrite: false })); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, .003 + Math.abs(x) * .0004, z); S.add(m); return m; };

  /* ---- le grand écran : le vrai code de L'karne et un réseau de neurones ---- */
  const moniteur = new T.Group(), MW = 5.6, MH = 3.15, reseau = new T.Group(), noeuds = [], signaux = [];
  { const PW = 2240, PH = 1260, K = MW / PW, px = (x, y) => [(x - PW / 2) * K, (PH / 2 - y) * K], NX = 1500, coul = { c: '#6c7986', k: '#fc5fa3', t: '#5dd8ff', n: '#d0bf69', s: '#fc6a5d', a: '#fd8f3f', x: '#e6e7ea' };
    const mots = /^(import|final|class|var|let|init|self|for|in|return|enum|case|static|false|true)$/;
    [3, 5, 5, 2].forEach((n, c) => noeuds.push(Array.from({ length: n }, (_, k) => [NX + 100 + c * 180, 420 + (k - (n - 1) / 2) * 108])));
    const page = toile(PW, PH, g => { g.fillStyle = '#1f1f24'; g.fillRect(0, 0, PW, PH); g.fillStyle = '#2b2b31'; g.fillRect(0, 0, PW, 54); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(32 + i * 32, 27, 10, 0, 7); g.fill(); });
      g.textBaseline = 'middle'; g.fillStyle = '#d5d6da'; g.font = '600 23px -apple-system, Figtree, sans-serif'; g.fillText("L'karne", 150, 28); g.fillStyle = '#26262c'; g.fillRect(0, 54, 290, PH); g.font = '500 22px -apple-system, Figtree, sans-serif';
      ['Lkarne', '   Models', '      Boutique', '      Client', '      Mouvement', '      Langue', '      Sauvegarde', '      Securite', '   Views', '      AccueilView', '      ClientsListView', '      ClientDetailView', '      CompteView', '      ReglagesView'].forEach((x, i) => { if (i === 3) { g.fillStyle = '#3b4a78'; g.beginPath(); g.roundRect(10, 76 + i * 40, 270, 36, 8); g.fill(); } g.fillStyle = i === 3 ? '#fff' : '#b9bbc2'; g.fillText(x, 24, 95 + i * 40); });
      g.save(); g.beginPath(); g.rect(290, 54, NX - 300, PH); g.clip(); g.font = '500 21px "SF Mono", Menlo, Consolas, monospace'; const lg = g.measureText('m').width;
      CODE.slice(4, 48).forEach((l, i) => { const y = 84 + i * 27; g.fillStyle = '#5d6068'; g.textAlign = 'right'; g.fillText(i + 5, 346, y); g.textAlign = 'left'; let x = 370;
        for (const m of l.matchAll(/\/\/.*|"[^"]*"|@\w+|\w+|\s+|[^\w\s]/g)) { const w = m[0]; g.fillStyle = coul[w.startsWith('//') ? 'c' : w[0] === '"' ? 's' : w[0] === '@' ? 'a' : mots.test(w) ? 'k' : /^\d/.test(w) ? 'n' : /^[A-Z]/.test(w) ? 't' : 'x']; g.fillText(w, x, y); x += w.length * lg; } }); g.restore();
      g.fillStyle = '#17171c'; g.fillRect(NX, 54, PW - NX, PH); g.strokeStyle = '#8f86ff'; for (let c = 0; c < 3; c++) for (const a of noeuds[c]) for (const b of noeuds[c + 1]) { g.globalAlpha = .38; g.lineWidth = 2; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } g.globalAlpha = 1;
      noeuds.forEach((l, c) => l.forEach(([x, y]) => { g.fillStyle = ['#ff8f66', '#b8b1ff', '#b8b1ff', '#5fe0cf'][c]; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); }));
      g.fillStyle = '#101014'; g.fillRect(NX, 800, PW - NX, PH); g.font = '500 23px "SF Mono", Menlo, Consolas, monospace'; [['hama@mac ~ %', '#5fe0cf'], ['git status', '#e6e7ea'], ['On branch main', '#b9bbc2'], ['nothing to commit,', '#b9bbc2'], ['working tree clean', '#b9bbc2'], ['hama@mac ~ %', '#5fe0cf']].forEach(([x, c], i) => { g.fillStyle = c; g.fillText(x, NX + 34 + (i === 1 ? 182 : 0), 850 + (i > 1 ? i - 1 : 0) * 40); }); });
    page.anisotropy = r.capabilities.getMaxAnisotropy(); const alu2 = std('#5d6066', .38, .9);
    const dosM = plaque(MW + .12, MH + .12, .12, .07, alu2, .025); dosM.rotation.x = Math.PI / 2; dosM.position.z = -.125; const bordM = new T.Mesh(new T.PlaneGeometry(MW + .08, MH + .08), std('#040405', .15)); bordM.position.z = -.002;
    const vitre = new T.Mesh(new T.PlaneGeometry(MW, MH), new T.MeshBasicMaterial({ map: page, toneMapped: false })); vitre.position.z = .004; vitre.userData.ombre = bordM.userData.ombre = false; moniteur.vitre = vitre;
    const gs = new T.CircleGeometry(.024, 16), ms = new T.MeshBasicMaterial({ color: '#ffe2b8', toneMapped: false }); for (let k = 0; k < 12; k++) { const b = new T.Mesh(gs, ms); b.userData = { ombre: false, d: k / 12, k }; signaux.push(b); reseau.add(b); }
    noeuds.forEach(l => l.forEach((q, i) => l[i] = V3(...px(...q), 0))); reseau.position.z = .008; const zone = new T.Mesh(new T.PlaneGeometry((PW - NX) * K, 740 * K), new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); zone.position.set(...px((NX + PW) / 2, 420), 0); zone.userData.ombre = false; reseau.add(zone);
    const ecranM = new T.Group(); ecranM.add(dosM, bordM, vitre, reseau); ecranM.position.y = 3.05; ecranM.rotation.x = -.03;
    const pied = plaque(1.9, 1.25, .05, .08, alu2, .015); pied.position.z = -.25; const mat_ = plaque(.62, .1, 2.6, .03, alu2, .01); mat_.position.set(0, .04, -.42); const bras = new T.Mesh(new T.BoxGeometry(.5, .3, .32), alu2); bras.position.set(0, 2.6, -.27); moniteur.add(pied, mat_, bras, ecranM);
    pose(moniteur, .55, 0, -1.85); contact(.55, -2.1, 1.9, 1.25, .8); }

  /* ---- le MacBook ---- */
  // Proportions d'un MacBook Pro 14 pouces : 31,3 x 22,1 cm, écran avec encoche, clavier AZERTY.
  const alu = std('#c4c7ca', .36, .92), noir = std('#101214', .5), encre = std('#08090a', .75), ordi = new T.Group();
  const LX = 3.3, LZ = 2.32, HB = .115;
  ordi.add(Object.assign(plaque(LX, LZ, HB, .16, alu, .034), { name: 'coque' }));
  for (const x of [-1.32, 1.32]) for (const z of [-.88, .88]) { const p = cyl(.1, .09, .02, encre, 24); p.position.set(x, -.012, z); ordi.add(p); }
  ordi.position.y = .012;
  // encoche pour le doigt, à l'avant
  const doigt = plaque(.52, .05, .02, .02, std('#7d8184', .5, .8), .004); doigt.position.set(0, HB - .017, LZ / 2 - .012); ordi.add(doigt);
  let legendes;
  // le puits noir et les touches
  const U = .1945, PAS = .184, KZ = -.955, KL = 14.5 * U; const puits = plaque(KL + .035, PAS * 6 + .035, .003, .035, std('#0b0c0d', .8), .001); puits.position.set(0, HB, KZ + PAS * 3); ordi.add(puits);
  { const R = [
      [['esc', 1.5], ...'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12'.split(' ').map(t => [t, 1]), ['', 1]],
      ['@#', '&1', 'é2', '"3', "'4", '(5', '§6', 'è7', '!8', 'ç9', 'à0', ')°', '-_'].map(t => [t, 1]).concat([['⌫', 1.5]]),
      [['⇥', 1.75], ...'AZERTYUIOP'.split('').map(t => [t, 1]), ['^¨', 1], ['$*', 1]],
      [['⇪', 1.75], ...'QSDFGHJKLM'.split('').map(t => [t, 1]), ['ù%', 1], ['`£', 1]],
      [['⇧', 1.25], ['<>', 1], ...'WXCVBN'.split('').map(t => [t, 1]), [',?', 1], [';.', 1], [':/', 1], ['=+', 1], ['⇧', 2.25]],
      [['fn', 1], ['⌃', 1], ['⌥', 1], ['⌘', 1.25], ['', 5], ['⌘', 1.25], ['⌥', 1]]];
    const cles = []; R.forEach((l, i) => { let x = 0; for (const [t, w] of l) { cles.push([t, x, i, w, 1]); x += w; } });
    cles.push(['⏎', 13.75, 2, .75, 2], ['◂', 11.5, 5.5, 1, .5], ['▴', 12.5, 5, 1, .5], ['▾', 12.5, 5.5, 1, .5], ['▸', 13.5, 5.5, 1, .5]);
    const types = new Map(); for (const c of cles) { const k = c[3] + 'x' + c[4]; types.set(k, [...(types.get(k) || []), c]); }
    const touche_ = std('#17191b', .62), jeu = .024, m = new T.Matrix4();
    for (const l of types.values()) { const [, , , w, h] = l[0], g = plaque(w * U - jeu, h * PAS - jeu, .022, .024, touche_, .006).geometry, k = new T.InstancedMesh(g, touche_, l.length); k.userData.ombre = false;
      l.forEach(([, x, y], i) => k.setMatrixAt(i, m.makeTranslation(-KL / 2 + (x + w / 2) * U, HB + .001, KZ + (y + h / 2) * PAS))); ordi.add(k); }
    const PX = 2048, PY = Math.round(PX * PAS * 6 / KL), lettres = toile(PX, PY, g => { const q = PX / 14.5, v = PY / 6; g.fillStyle = '#f2f4f5'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const [t, x, y, w, h] of cles) { const cx = (x + w / 2) * q, cy = (y + h / 2) * v; if (!t) continue;
        const f = n => g.font = `500 ${n}px -apple-system, "SF Pro Text", "Helvetica Neue", Arial, sans-serif`;
        if (/^F\d|esc|fn/.test(t)) { f(30); g.fillText(t, cx, cy); } else if (t.length === 2) { f(40); g.fillText(t[1], cx, cy - v * .19); g.fillText(t[0], cx, cy + v * .2); } else { f(h < 1 ? 34 : 52); g.fillText(t, cx, cy + 2); } } });
    const pl = legendes = new T.Mesh(new T.PlaneGeometry(KL, PAS * 6), new T.MeshBasicMaterial({ map: lettres, transparent: true, opacity: .85, depthWrite: false })); pl.rotation.x = -Math.PI / 2; pl.position.set(0, HB + .0245, KZ + PAS * 3); pl.userData.ombre = false; ordi.add(pl);
    const doigtID = new T.Mesh(new T.RingGeometry(.05, .057, 32), std('#5a5f63', .35, .8)); doigtID.rotation.x = -Math.PI / 2; doigtID.position.set(KL / 2 - U / 2, HB + .0245, KZ + PAS / 2); ordi.add(doigtID);
    // haut-parleurs : deux grilles de petits trous
    const trous = toile(64, 640, (g, w, h) => { g.fillStyle = '#1b1d1f'; for (let y = 5; y < h; y += 10) for (let x = 5; x < w; x += 10) { g.beginPath(); g.arc(x + (y % 20 === 5 ? 0 : 0), y, 2.7, 0, 7); g.fill(); } });
    for (const x of [-1, 1]) { const g = new T.Mesh(new T.PlaneGeometry(.1, 1.08), new T.MeshStandardMaterial({ map: trous, transparent: true, roughness: .8, depthWrite: false })); g.rotation.x = -Math.PI / 2; g.position.set(x * (KL / 2 + .1), HB + .0012, KZ + PAS * 3); g.userData.ombre = false; ordi.add(g); }
  }
  // le grand trackpad en verre, avec son fin contour
  const tour_ = plaque(1.41, .85, .002, .062, std('#86898c', .6, .6), .0005); tour_.position.set(0, HB, .665); ordi.add(tour_);
  const pad = plaque(1.395, .835, .004, .055, std('#bfc2c5', .3, .75), .001); pad.position.set(0, HB, .665); ordi.add(pad);
  // les ports
  for (const [x, z, l] of [[-1, -.82, .16], [-1, -.55, .1], [-1, -.35, .1], [-1, -.12, .05], [1, -.72, .16], [1, -.42, .1], [1, -.1, .24]]) { const t = new T.Mesh(new T.BoxGeometry(.006, .032, l), encre); t.position.set(x * (LX / 2 - .001), HB / 2, z); ordi.add(t); }
  // la charnière et l'écran
  const charn = new T.Mesh(new T.CylinderGeometry(.034, .034, 2.7, 20), encre); charn.rotation.z = Math.PI / 2; charn.position.set(0, HB - .012, -LZ / 2 + .045); ordi.add(charn);
  const EW = 3.2, EH = 2, LH = 2.15, CY = LH - .05 - EH / 2, capot = new T.Group(); capot.position.set(0, HB + .012, -LZ / 2 + .05); capot.rotation.x = -.24;
  const dos = plaque(LX, LH, .05, .13, alu, .02); dos.rotation.x = Math.PI / 2; dos.position.set(0, LH / 2, -.05); capot.add(dos);
  const bord = plan(rond(LX - .03, LH - .03, .115), LX, LH, std('#050607', .12)); bord.position.set(0, LH / 2, .0015); bord.userData.ombre = false; capot.add(bord);
  const ec = document.createElement('canvas'); ec.width = 2048; ec.height = 1280;
  const tc = document.createElement('canvas'); tc.width = 1024; tc.height = 2219; const tx = new T.CanvasTexture(tc); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8;   // l'écran de l'iPhone
  const et = new T.CanvasTexture(ec); et.colorSpace = T.SRGBColorSpace; et.anisotropy = r.capabilities.getMaxAnisotropy();
  const ecran = plan(rond(EW, EH, .055), EW, EH, new T.MeshBasicMaterial({ map: et, toneMapped: false })); ecran.position.set(0, CY, .004); ecran.userData.ombre = false; capot.add(ecran);
  // l'encoche et la caméra : elles s'effacent quand on entre dans l'écran
  const mEnc = new T.MeshBasicMaterial({ color: '#050607', transparent: true }), enc = new T.Group(), eb = new T.Mesh(new T.ShapeGeometry(rond(.4, .12, .03), 8), mEnc), cam_ = new T.Mesh(new T.CircleGeometry(.014, 20), new T.MeshBasicMaterial({ color: '#1c2a3d', transparent: true }));
  cam_.position.set(0, -.035, .001); enc.add(eb, cam_); enc.position.set(0, CY + EH / 2 - .035, .006); enc.traverse(o => o.userData.ombre = false); capot.add(enc);
  ordi.add(capot); pose(ordi, 0, .012, .35); contact(0, .38, 3.35, 2.4, .95);
  const lueur = new T.PointLight('#e0d3ff', 1, 6, 2); lueur.position.set(0, .9, .9); S.add(lueur);

  /* ---- l'iPhone ---- */
  let vitreTel, mIle, mOeil; const tel = new T.Group(), tt = new T.Texture(await image('bureau/img/lk-accueil.webp')); tt.colorSpace = T.SRGBColorSpace; tt.anisotropy = 8; tt.needsUpdate = true;
  { const t = new T.Group(), titane = std('#6b6964', .34, .95), corps = plaque(.78, 1.63, .085, .135, titane, .016); corps.rotation.x = Math.PI / 2; corps.position.set(0, .84, -.085);
    const verre = plan(rond(.762, 1.612, .126), .762, 1.612, new T.MeshPhysicalMaterial({ color: '#020203', roughness: .06, clearcoat: 1, clearcoatRoughness: .02 })); verre.position.set(0, .84, .0012);
    const v = plan(rond(.73, 1.582, .112), .73, 1.582, new T.MeshBasicMaterial({ map: tx, toneMapped: false })); vitreTel = v; v.position.set(0, .84, .004); v.userData.ombre = verre.userData.ombre = false;
    const ile = new T.Mesh(new T.ShapeGeometry(rond(.2, .056, .028), 10), mIle = new T.MeshBasicMaterial({ color: '#000', transparent: true })); ile.position.set(0, 1.575, .006); ile.userData.ombre = false; const oeil_ = new T.Mesh(new T.CircleGeometry(.011, 16), mOeil = new T.MeshBasicMaterial({ color: '#16203a', transparent: true })); oeil_.position.set(.066, 1.575, .007); oeil_.userData.ombre = false; t.add(corps, verre, v, ile, oeil_);
    for (const [x, y, h] of [[.391, 1.13, .2], [-.391, 1.3, .075], [-.391, 1.15, .125], [-.391, .99, .125]]) { const b = plaque(.012, .034, h, .005, titane, .004); b.position.set(x, y - h / 2, -.043); t.add(b); }
    for (const y of [.2, 1.5]) for (const x of [-.3903, .3903]) { const b = new T.Mesh(new T.BoxGeometry(.001, .012, .082), std('#4b4a47', .6)); b.position.set(x, y, -.0425); t.add(b); }
    // un support de recharge en aluminium
    t.rotation.x = -.2; t.position.set(0, .3, .1); const m = std('#b9bcc2', .32, .92), base = cyl(.5, .52, .06, m, 72), galet = cyl(.3, .3, .07, std('#e8e9ec', .5), 64); galet.rotation.x = Math.PI / 2 - .2; galet.position.set(0, 1.18, -.31); const bras = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V3(0, .04, -.3), V3(0, .5, -.4), V3(0, 1, -.4), V3(0, 1.17, -.31)]), 32, .05, 16), m); base.position.z = -.12; tel.add(t, base, galet, bras); }
  tel.rotation.y = -.3; pose(tel, 2.7, 0, .95); contact(2.7, .85, 1.05, 1.05, .85);

  /* ---- une tasse de café ---- */
  { const g = new T.Group(), ceram = new T.MeshPhysicalMaterial({ color: '#e8e4dc', roughness: .35, clearcoat: .5, clearcoatRoughness: .3 }); g.add(tour([[0, 0], [.26, 0], [.31, .03], [.33, .12], [.335, .62], [.33, .655], [.305, .65], [.3, .58], [.29, .1], [0, .07]], ceram)); const cafe = cyl(.3, .3, .01, std('#1c0d06', .12), 48); cafe.position.y = .53; g.add(cafe);
    g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[.31, .52, 0], [.5, .53, 0], [.57, .36, 0], [.5, .19, 0], [.31, .17, 0]].map(p => V3(...p))), 32, .042, 14), ceram)); g.rotation.y = .5; pose(g, -3.45, 0, .5); contact(-3.45, .5, .72, .72, .9); }
  const brume = toile(128, 128, g => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#ffffff88'); d.addColorStop(1, '#ffffff00'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
  const vapeur = Array.from({ length: 9 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: brume, transparent: true, depthWrite: false, opacity: 0 })); s.userData.d = i / 9; S.add(s); return s; });

  /* ---- la lampe : modèle CC0 de Poly Haven ---- */
  let ampouleM; const lampe = new T.Group(); { let o = 0; const lis = (C, n) => { const a = new C(binL, o, n); o += n * C.BYTES_PER_ELEMENT; return a; }, mat = std('#fff', 1, 1, { ...mL, side: T.DoubleSide, normalMapType: T.TangentSpaceNormalMap }); mat.metalnessMap = mL.roughnessMap;
    for (const [n, i, m] of [[17533, 67794, mat], [973, 4512, ampouleM = new T.MeshBasicMaterial({ color: '#ffe0ad' })]]) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(lis(Int16Array, n * 3), 3, true)); g.setAttribute('uv', new T.BufferAttribute(lis(Uint16Array, n * 2), 2, true)); g.setIndex(new T.BufferAttribute(lis(Uint16Array, i), 1)); g.setAttribute('normal', new T.BufferAttribute(lis(Int8Array, n * 3), 3, true)); o += o % 2; const x = new T.Mesh(g, m); if (m !== mat) x.userData.ombre = false; lampe.add(x); }
    for (const t of Object.values(mL)) { t.flipY = false; t.needsUpdate = true; } lampe.scale.setScalar(5); lampe.rotation.y = Math.PI / 2 + .45; }
  pose(lampe, 4.4, .02, -1.5); lampe.updateMatrixWorld(true); const ampoule = lampe.localToWorld(V3(-.005, .66, -.19)); contact(4.4, -1.5, .7, .7, .8);
  const halo_ = new T.Sprite(new T.SpriteMaterial({ map: brume, color: '#ffb765', transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); halo_.position.copy(ampoule); halo_.scale.setScalar(2.3); S.add(halo_);

  /* ---- le petit serveur ---- */
  const serveur = new T.Group(), voyants = [];
  { const noirM = std('#2a2d33', .42, .6), n = 5, h = .36, grille = toile(512, 160, (g, w, H) => { g.fillStyle = '#7b8089'; g.fillRect(0, 0, w, H); g.fillStyle = '#08090b'; for (let y = 0, k = 0; y < H + 8; y += 9, k++) for (let x = k % 2 * 5; x < w; x += 10) { g.beginPath(); g.arc(x, y, 3.2, 0, 7); g.fill(); } }), halo = toile(64, 64, g => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, '#fff'); d.addColorStop(.16, '#ffffffd0'); d.addColorStop(.3, '#ffffff38'); d.addColorStop(1, '#ffffff00'); g.fillStyle = d; g.fillRect(0, 0, 64, 64); });
    for (const x of [-.86, .86]) for (const z of [-.5, .5]) { const m = plaque(.07, .07, n * h + .22, .01, noirM, .004); m.position.set(x, 0, z); serveur.add(m); } const haut = plaque(1.82, 1.12, .05, .04, noirM, .012), bas = haut.clone(); haut.position.y = n * h + .2; bas.position.y = .03; serveur.add(haut, bas);
    for (let i = 0; i < n; i++) { const y = .11 + i * h, b = plaque(1.66, 1.02, h - .012, .015, std('#3a3e46', .45, .55), .008), f = new T.Mesh(new T.PlaneGeometry(1.06, h - .1), std('#fff', .55, .15, { map: grille })); b.position.y = y; f.position.set(-.22, y + (h - .035) / 2, .513); f.userData.ombre = false; serveur.add(b, f);
      for (let k = 0; k < 3; k++) { const t = new T.Mesh(new T.BoxGeometry(.016, h - .09, .012), std('#565b64', .4, .7)); t.position.set(-.48 + k * .27, y + (h - .035) / 2, .516); serveur.add(t); }
      for (let k = 0; k < 5; k++) { const l = new T.Mesh(new T.PlaneGeometry(.12, .12), new T.MeshBasicMaterial({ map: halo, color: new T.Color(k === 4 ? '#ffae5c' : i % 2 ? '#6fd0ff' : '#5dffb0').multiplyScalar(1.5), transparent: true, depthWrite: false, blending: T.AdditiveBlending })); l.position.set(.4 + k * .085, y + (h - .035) / 2, .53); l.userData.ombre = false; voyants.push(l); serveur.add(l); } } }
  serveur.rotation.y = .24; pose(serveur, -4.35, 0, -1.1); contact(-4.35, -1.1, 1.9, 1.2, .95, .24);

  /* ---- les certificats encadrés, posés sur le bureau ---- */
  const cadres = new T.Group(), ombresC = [];
  { const im = await Promise.all(['cert-data', 'cert-ibm', 'cert-reseau'].map(n => image(`bureau/img/${n}.webp`)));
    im.forEach((q, i) => { const w = 1.3, h = .92, g = new T.Group(), t = toile(1024, 724, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); const k = Math.min(W / q.width, H / q.height); c.drawImage(q, (W - q.width * k) / 2, (H - q.height * k) / 2, q.width * k, q.height * k); });
      const b = plaque(w + .24, h + .24, .09, .015, std('#15161a', .35, .3), .01); b.rotation.x = Math.PI / 2; const f = new T.Mesh(new T.PlaneGeometry(w + .14, h + .14), std('#e9e8e4', .9)); f.position.z = .0915; const v = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshPhysicalMaterial({ map: t, roughness: .6, clearcoat: .6, clearcoatRoughness: .08 })); v.position.z = .093; const d = new T.Group(); d.add(b, f, v); d.position.y = (h + .24) / 2; d.rotation.x = -.13; const pied = plaque(.3, .9, .03, .02, std('#15161a', .5), .008); pied.rotation.x = Math.PI / 2 + .3; pied.position.set(0, .48, -.2); g.add(d, pied);
      const [x, y, z, ry, k] = [[-6.55, 0, -.75, .2, 1.2], [-4.4, 2.06, -1.05, .2, 1], [-8.75, 0, -.35, .34, 1.2]][i]; g.scale.setScalar(k); g.position.set(x, y, z); g.rotation.y = ry; cadres.add(g); if (!y) ombresC.push(contact(x, z - .12, 1.75, .5, .8, ry)); }); }
  pose(cadres);

  /* ---- la photo de Hama, dans un petit cadre à côté du MacBook ---- */
  const moi = PHOTO ? await image(PHOTO) : null, portrait = new T.Group();
  if (moi) { const w = .74, h = .92, t = toile(740, 920, (c, W, H) => { c.fillStyle = '#e9ebee'; c.fillRect(0, 0, W, H); const k = Math.max(W / moi.width, H / moi.height); c.drawImage(moi, (W - moi.width * k) / 2, H - moi.height * k, moi.width * k, moi.height * k); });
    const b = plaque(w + .2, h + .2, .07, .02, std('#7a4a2b', .5, .05), .012); b.rotation.x = Math.PI / 2; const f = new T.Mesh(new T.PlaneGeometry(w + .12, h + .12), std('#f1efe9', .9)); f.position.z = .0715; const v = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshPhysicalMaterial({ map: t, color: '#dcdcdc', roughness: .6, clearcoat: .6, clearcoatRoughness: .08 })); v.position.z = .073;
    const d = new T.Group(); d.add(b, f, v); d.position.y = (h + .2) / 2; d.rotation.x = -.14; const pied = plaque(.22, .8, .03, .02, std('#3a2416', .6), .008); pied.rotation.x = Math.PI / 2 + .3; pied.position.set(0, .42, -.18); portrait.add(d, pied); portrait.rotation.y = .2; portrait.scale.setScalar(1.12); pose(portrait, -2.42, 0, .1); contact(-2.42, 0, 1.15, .4, .8, .2); }

  /* ---- la carte de visite ---- */
  const carte = new T.Group(), sig = document.createElement('canvas'); sig.width = 1248; sig.height = 240; signer(sig, { encre: '#12262a', fixe: true });
  { const t = toile(1020, 660, (c, W, H) => { c.fillStyle = '#fff'; c.fillRect(0, 0, W, H); c.drawImage(sig, 90, 170, 840, 161); c.fillStyle = '#12262a'; c.textAlign = 'center'; c.font = '700 54px Gabarito, sans-serif'; c.fillText('Hama Sidi Jekani', W / 2, 455); c.font = '500 36px Figtree, sans-serif'; c.fillText(texte.ui.carteR, W / 2, 515); });
    const b = plaque(1.02, .66, .012, .03, std('#f4f2ee', .7), .003), f = plan(rond(1.02, .66, .03), 1.02, .66, std('#fff', .6, 0, { map: t })); f.rotation.x = -Math.PI / 2; f.position.y = .0125; f.userData.ombre = false; carte.add(b, f); }
  pose(carte, -2.5, .002, 1.45); const ombreCarte = contact(-2.5, 1.45, 1, .64, .5, .22); carte.rotation.y = .22; carte.scale.setScalar(1.15);

  /* ---- lumières : le jour qui vient de la fenêtre, un peu de lampe et l'éclat des écrans ---- */
  const hemi = new T.HemisphereLight('#dfe4ee', '#6b5a48', .25); S.add(hemi);
  const jour = new T.DirectionalLight('#fff', 1.6); jour.position.set(-5, 8, 3); jour.castShadow = true; Object.assign(jour.shadow.camera, { left: -11, right: 9, top: 7, bottom: -5, near: 1, far: 26 }); jour.shadow.mapSize.set(2048, 2048); jour.shadow.bias = -.0004; jour.shadow.normalBias = .02; jour.shadow.radius = 4; S.add(jour);
  const spot = new T.SpotLight('#ffcb92', 14, 16, 1.12, .9, 1.6); spot.position.copy(ampoule); spot.target.position.set(1.6, 0, .9); S.add(spot, spot.target);
  const ecl = new T.PointLight('#dfe4ff', 1.5, 9, 1.7); ecl.position.set(.5, 2.6, -.6); S.add(ecl);

  /* ---- la plongée dans l'écran ---- */
  const nuage = (n, taille_, f, couleurs) => { const a = new Float32Array(n * 3), c = new Float32Array(n * 3), k = new T.Color(); for (let i = 0; i < n; i++) { a.set(f(i), i * 3); k.set(couleurs[i % couleurs.length]); c.set([k.r, k.g, k.b], i * 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); const p = new T.Points(g, new T.PointsMaterial({ size: taille_, map: brume, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); p.frustumCulled = false; S.add(p); return p; };
  const etincelles = nuage(520, .034, () => [0, 0, 0], ['#ff9f7a', '#b27cff', '#6f8bff', '#7fe0ff', '#ffffff']), jet = Array.from({ length: 520 }, () => [(alea() - .5) * 3.1, (alea() - .5) * 1.9, alea(), .6 + alea()]);
  // la pièce s'assombrit, l'écran prend toute la lumière
  const ambiance = (p, z) => { const n = Math.max(T.MathUtils.smoothstep(p, .5, .84), z * .8); piece.material.color.setScalar(1.12 * (1 - .72 * n)); hemi.intensity = .25 - .12 * n; S.environmentIntensity = .95 - .6 * n; jour.intensity = 1.6 * (1 - .75 * n); spot.intensity = 14 * (1 - .5 * n); ecl.intensity = 1.5 + 3 * n; lueur.intensity = (.4 + 2.5 * n * (z ? 0 : 1)) * ouv;
    // le soir : la fenêtre s'éteint, la lampe éclaire le bureau
    if (nuit > 0) { const s = nuit; piece.material.color.multiply(teinte.setRGB(1 - .74 * s, 1 - .72 * s, 1 - .6 * s)); hemi.intensity *= 1 + .5 * s; S.environmentIntensity *= 1 - .48 * s; jour.intensity *= 1 - .93 * s; spot.intensity *= 1 + 4 * s; ecl.intensity *= 1 + .8 * s; } if (ampouleM) ampouleM.color.set('#ffe0ad').multiplyScalar(.75 + 2.6 * nuit); halo_.material.opacity = nuit * .8; };
  // la pièce suit l'heure du visiteur ; un clic sur la lampe l'allume ou l'éteint
  const pente = (x, a, b) => T.MathUtils.smoothstep(x, a, b), selonHeure = () => { const d = new Date(), x = d.getHours() + d.getMinutes() / 60; return 1 - pente(x, 6.5, 8) + pente(x, 17.5, 19.5); };
  const teinte = new T.Color(); let nuit = selonHeure(), choixN = null;

  /* ---- la caméra ---- */
  const V = (...a) => new T.Vector3(...a);
  const OUVERT = -.24, FERME = Math.PI / 2 - .005; let ouv = ouvert ? 1 : 0, debutO = 0;
  const capotA = u => { const e = 1 - (1 - u) ** 3; capot.rotation.x = FERME + (OUVERT - FERME) * e; const l = Math.max(0, (u - .55) / .45); ecran.material.color.setScalar(l * l); legendes.material.opacity = .15 + .75 * l; ouv = u; r.shadowMap.needsUpdate = true; };
  let etapes, W = 1, H = 1;
  // Un seul mouvement : la caméra passe par ces points sans jamais s'arrêter (courbe d'Hermite, vitesse continue).
  const T_ = [0, .26, .53, .8, 1];
  function taille() {
    W = innerWidth; H = innerHeight; r.setPixelRatio(ratio); r.setSize(W, H, false); cam.aspect = W / H;
    const haut = cam.aspect < 1, carre = haut ? T.MathUtils.smoothstep(cam.aspect, .55, .75) : 0, rec = haut ? Math.min(1.9, .62 / cam.aspect + .35) + .42 * carre : Math.max(1, 1.45 / cam.aspect);
    const em = haut ? .78 : 1; if (moniteur.scale.x !== em) { moniteur.scale.setScalar(em); moniteur.position.x = haut ? .1 : .55; carte.position.set(haut ? -.75 : -2.5, .002, haut ? 2.15 : 1.45); ombreCarte.position.x = carte.position.x; ombreCarte.position.z = carte.position.z; r.shadowMap.needsUpdate = true; } const garde = capot.rotation.x; capot.rotation.x = OUVERT; S.updateMatrixWorld(true); const m_ = auTel(), but_ = m_ ? vitreTel : ecran, [EW_, EH_] = m_ ? [.73, 1.582] : [EW, EH], C = but_.getWorldPosition(V()), q = but_.getWorldQuaternion(new T.Quaternion()), n = V(0, 0, 1).applyQuaternion(q), t = Math.tan(cam.fov * Math.PI / 360);
    const d = Math.min(EH_ / 2 / t, EW_ / 2 / t / cam.aspect), loin = Math.max(EH_ / 2 / t, EW_ / 2 / t / cam.aspect) * 1.18;
    const face = k => C.clone().addScaledVector(n, k);
    const P = haut
      ? [[V(.1, 2.88 * rec, 9.2 * rec), V(.1, 1.3, 0), 0, .235 + .045 * carre], [V(2.7, 2.1, 9), V(2.6, .9, 0), 0, .17], [V(-4.6, 2.5, 13.4), V(-5.35, 1.35, -.5), 0, .15], [face(loin), C, 0, 0], [face(d), C, 0, 0]]
      : [[V(-.4, 2.8, 10.4 * rec), V(.3, 1.6, 0), .16, .15], [V(3, 2.1, 8.2), V(2.3, 1.05, 0), .1, .03], [V(-4.9, 2.35, 8.5), V(-6.1, 1.45, -.6), .155, -.08], [face(loin), C, 0, 0], [face(d), C, 0, 0]];
    etapes = P.map(([p, c, x, y]) => [p.x, p.y, p.z, c.x, c.y, c.z, x, y]);
    etapes.pente = etapes.map((e, i) => e.map((_, k) => { const A = etapes[Math.max(0, i - 1)], B = etapes[Math.min(4, i + 1)], v = (B[k] - A[k]) / (T_[Math.min(4, i + 1)] - T_[Math.max(0, i - 1)]); return i === 0 ? v * .55 : i === 3 ? (etapes[4][k] - e[k]) / (T_[4] - T_[3]) : i === 4 ? v * .55 : v; }));
    capot.rotation.x = garde; decran();
  }
  const oeil = V(), vers = V(), cibleT = V(), quatT = new T.Quaternion(); let zt = 0, versT = 0, arrive = null;
  function camera(p, t) {
    let i = 0; while (i < 3 && p > T_[i + 1]) i++;
    const h = T_[i + 1] - T_[i], u = Math.max(0, Math.min(1, (p - T_[i]) / h)), u2 = u * u, u3 = u2 * u, a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = 3 * u2 - 2 * u3, d = u3 - u2;
    const v = etapes[i].map((x, k) => a * x + b * h * etapes.pente[i][k] + c * etapes[i + 1][k] + d * h * etapes.pente[i + 1][k]);
    const pl = i === 3 ? u : 0; cam.fov = 34 + Math.sin(Math.PI * pl) ** 2 * 7;
    oeil.set(v[0], v[1], v[2]); vers.set(v[3], v[4], v[5]); cam.position.copy(oeil); cam.lookAt(vers);
    const libre = Math.max(0, 1 - p / .8) * (1 - zt); cam.translateX(sx * .35 * libre); cam.translateY(-sy * .18 * libre);
    // l'approche de l'iPhone : bien en face, l'écran occupe 84 % de la hauteur
    if (zt > 0) { const e = zt * zt * zt * (zt * (6 * zt - 15) + 10), q0 = cam.quaternion.clone(); vitreTel.getWorldPosition(cibleT); vitreTel.getWorldQuaternion(quatT); cam.position.lerp(vers.copy(cibleT).addScaledVector(oeil.set(0, 0, 1).applyQuaternion(quatT), 1.582 / 2 / Math.tan(17 * Math.PI / 180) / .84), e); cam.quaternion.copy(q0.slerp(quatT, e)); v[6] *= 1 - e; v[7] *= 1 - e; cam.fov += (34 - cam.fov) * e; }
    cam.setViewOffset(W, H, -v[6] * W, -v[7] * H, W, H); piece.position.copy(cam.position).multiplyScalar(.9);
    return pl;
  }
  const pc2 = V(); let sx = 0, sy = 0, mx = 0, my = 0; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; } });

  /* ---- l'image de l'écran : le même bureau que la page, au même endroit ---- */
  // Recopie le vrai bureau de la page (fonds, images, textes) au même endroit : l'entrée dans l'écran ne se voit pas.
  let verrou = ouvert ? 0 : 1, demarre = ouvert ? 1 : 0; const logo = await image(document.querySelector('link[rel=icon]').href);
  const plein_ = (g, im, w, h, iw, ih) => { const k = Math.max(w / iw, h / ih); g.drawImage(im, (iw - w / k) / 2, (ih - h / k) / 2, w / k, h / k, 0, 0, w, h); };
  const svgs = new WeakMap(), dessinSvg = (el, c) => { if (svgs.has(el)) return svgs.get(el); svgs.set(el, null); const n = el.cloneNode(true), b = el.getBoundingClientRect(); n.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); n.setAttribute('width', b.width * 4); n.setAttribute('height', b.height * 4); n.style.color = c; image('data:image/svg+xml,' + encodeURIComponent(n.outerHTML)).then(i => { svgs.set(el, i); clearTimeout(dessinSvg.m); dessinSvg.m = setTimeout(decran, 60); }, () => {}); return null; };
  function decran() { const m = auTel(); peinsEcran(ec, et, m ? 1 : verrou, !m, demarre); peinsEcran(tc, tx, m ? verrou : 1, m, 1); }
  function peinsEcran(cv, texture, verrou, avecBureau, demarre) {
    const CW = cv.width, CH = cv.height, mi = CW / 2, etroitE = CH > CW, g = cv.getContext('2d'), k = echelle(), X = x => (x - innerWidth / 2) * k + mi, Y = v => (v - innerHeight / 2) * k + CH / 2; g.globalAlpha = 1; plein_(g, fond, CW, CH, fond.width, fond.height);
    const etroit = !etroitE && innerWidth * k < 1300, bureau = document.getElementById('desk');
    const peins = (el, op) => {
      if (el.dataset.nu !== undefined || (etroit && el.classList.contains('bar'))) return; const st = getComputedStyle(el); if (el.parentNode !== bureau) op *= +st.opacity; if (st.display === 'none' || st.visibility === 'hidden' && el !== bureau && !bureau.contains(el) || op < .02) return;
      const b = el.getBoundingClientRect(), R = Math.min(parseFloat(st.borderTopLeftRadius) * (st.borderTopLeftRadius.endsWith('%') ? b.width / 100 : 1) || 0, b.width / 2, b.height / 2); g.globalAlpha = op;
      if (b.width && st.backgroundColor !== 'rgba(0, 0, 0, 0)') { g.fillStyle = st.backgroundColor; g.beginPath(); g.roundRect(X(b.x), Y(b.y), b.width * k, b.height * k, R * k); g.fill(); }
      if (el.tagName === 'svg') { const im = dessinSvg(el, st.color); if (im && b.width) g.drawImage(im, X(b.x), Y(b.y), b.width * k, b.height * k); return; }
      if (el.tagName === 'IMG') { const im = icones.get(el.src); if (im && b.width) { g.save(); g.shadowColor = '#05041c90'; g.shadowBlur = 10 * k; g.shadowOffsetY = 4 * k; g.beginPath(); g.roundRect(X(b.x), Y(b.y), b.width * k, b.height * k, R * k); if (R > 2) { g.fillStyle = '#123'; g.fill(); g.shadowColor = 'transparent'; g.clip(); } g.drawImage(im, X(b.x), Y(b.y), b.width * k, b.height * k); g.restore(); } return; }
      for (const n of el.childNodes) if (n.nodeType === 1) peins(n, op); else if (n.nodeType === 3 && n.data.trim()) {
        g.font = `${st.fontWeight} ${parseFloat(st.fontSize) * k}px ${st.fontFamily}`; g.fillStyle = st.color; g.textBaseline = 'middle'; g.textAlign = 'center'; g.direction = st.direction; const rg = document.createRange(), lignes = [];
        for (const m of n.data.matchAll(/\S+/g)) { rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const q = rg.getBoundingClientRect(), l = lignes.at(-1); if (l && Math.abs(l.y - q.y) < 3) { l.t += ' ' + m[0]; l.a = Math.min(l.a, q.x); l.b = Math.max(l.b, q.right); } else lignes.push({ t: m[0], y: q.y, h: q.height, a: q.x, b: q.right }); }
        for (const l of lignes) if (l.b > l.a) g.fillText(l.t, X((l.a + l.b) / 2), Y(l.y + l.h / 2)); }
    };
    if (verrou < 1 && avecBureau) for (const e of bureau.children) if (e.id !== 'wall') peins(e, 1 - verrou);
    if (verrou > 0) { const d = new Date(), c = g.createLinearGradient(0, 0, 0, CH), H_ = document.getElementById('clock').dataset, f = '-apple-system, "SF Pro Display", Figtree, sans-serif', m = (1 - verrou) * 90, h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); c.addColorStop(0, '#0b0a2a55'); c.addColorStop(.6, '#0b0a2a22'); c.addColorStop(1, '#0b0a2a88'); g.globalAlpha = verrou; g.fillStyle = c; g.fillRect(0, 0, CW, CH); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = H_.dir || 'ltr';
      if (etroitE) { g.font = '600 58px ' + f; g.fillText(H_.jour || '', mi, 330 - m); g.direction = 'ltr'; g.font = '700 268px ' + f; g.fillText(h, mi, 500 - m); for (const [x, t] of [[170, 0], [CW - 170, 1]]) { g.fillStyle = '#0b0a2a80'; g.beginPath(); g.arc(x, CH - 230 + m, 66, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); if (t) { g.roundRect(x - 32, CH - 250 + m, 64, 44, 9); g.fill(); g.fillStyle = '#4a4870'; g.beginPath(); g.arc(x, CH - 228 + m, 14, 0, 7); } else { g.roundRect(x - 11, CH - 246 + m, 22, 52, 6); g.roundRect(x - 18, CH - 268 + m, 36, 18, 5); } g.fill(); } g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mi - 180, CH - 46, 360, 13, 7); g.fill(); }
      else { g.font = '600 62px ' + f; g.fillText(H_.jour || '', mi, 215 - m); g.direction = 'ltr'; g.font = '700 240px ' + f; g.fillText(h, mi, 380 - m);
        g.save(); g.beginPath(); g.arc(mi, 985 + m, 78, 0, 7); if (moi) { g.clip(); g.translate(mi - 78, 907 + m); plein_(g, moi, 156, 156, moi.width, moi.height); } else { const o = g.createLinearGradient(0, 907 + m, 0, 1063 + m); o.addColorStop(0, '#ff9468'); o.addColorStop(1, '#d9502a'); g.fillStyle = o; g.fill(); g.fillStyle = '#fff'; g.font = '700 70px ' + f; g.fillText('HS', mi, 989 + m); } g.restore(); g.fillStyle = '#fff'; g.font = '600 46px ' + f; g.fillText('Hama Sidi Jekani', mi, 1115 + m); } }
    // le démarrage : écran noir, logo du site et barre de progression, puis l'ouverture de session
    if (demarre < 1) { g.globalAlpha = Math.min(1, (1 - demarre) * 8); g.fillStyle = '#000'; g.fillRect(0, 0, CW, CH); g.drawImage(logo, mi - 85, 440, 170, 170); g.fillStyle = '#ffffff3d'; g.beginPath(); g.roundRect(mi - 190, 760, 380, 12, 6); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(mi - 190, 760, Math.max(12, 380 * Math.min(1, demarre / .85)), 12, 6); g.fill(); }
    g.globalAlpha = 1; texture.needsUpdate = true;
  }
  const icones = new Map(); await Promise.all([...document.querySelectorAll('#desk img')].map(async e => icones.set(e.src, await image(e.src))));

  /* ---- les objets cliquables ---- */
  const cibles = new Map([[ordi, 'ordi'], [tel, 'telephone'], [serveur, 'serveur'], [reseau, 'reseau'], [moniteur, 'moniteur'], [cadres, 'cadres'], [portrait, 'portrait'], [carte, 'carte'], [lampe, 'lampe']]), ray = new T.Raycaster(), pt = new T.Vector2();
  const touche = e => { pt.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); ray.setFromCamera(pt, cam); let o = ray.intersectObjects([...cibles.keys()].filter(o => o.visible), true)[0]?.object; while (o && !cibles.has(o)) o = o.parent; return cibles.get(o); };
  canvas.addEventListener('click', e => !versT && surClic[touche(e)]?.(e)); let der = 0, survol = ''; canvas.addEventListener('pointermove', e => { if (e.timeStamp - der > 60 && !versT) { der = e.timeStamp; survol = touche(e) || ''; canvas.style.cursor = survol ? 'pointer' : ''; } });
  const souleve = [[tel, 'telephone'], [serveur, 'serveur']].map(([o, n]) => ({ o, n, y: o.position.y, v: 0 }));

  r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
  capotA(ouv); taille(); if (verrou) { verrou = .5; decran(); r.initTexture(et); r.initTexture(tx); verrou = 1; decran(); }
  r.initTexture(tt); let clarte = 1, peintA = 0; const ecranTel = (dt, p) => { const app = p > .1 && p < .37 && !zt, but = app || zt || p >= .37 ? 1 : .62, carte = app ? tt : tx, m = vitreTel.material; if (m.map !== carte) { clarte -= dt * 5; if (clarte <= 0) { m.map = carte; clarte = 0; } } else clarte += (but - clarte) * Math.min(1, dt * 7); m.color.setScalar(Math.max(0, clarte)); }; let prec = 0, lent = 0, nb = 0, somme = 0, moyAv = 0, fige = false; const plein = ratio;
  // un premier rendu avec tout visible : textures et shaders sont prêts, le défilement ne saccade pas
  S.traverse(o => { if (o.isMesh || o.isPoints) { o.userData.fc = o.frustumCulled; o.frustumCulled = false; } }); camera(.5, 0); r.render(S, cam); S.traverse(o => { if (o.userData.fc !== undefined) o.frustumCulled = o.userData.fc; });
  return {
    taille, ecran: decran, jourNuit() { choixN = (choixN ?? selonHeure()) > .5 ? 0 : 1; },
    // on approche de l'iPhone (ou on s'en éloigne) ; « fini » est appelé à l'arrivée
    telephone(oui, fini) { versT = oui ? 1 : 0; arrive = fini; survol = ''; canvas.style.cursor = ''; },
    dessiner(p, t) {
      const dt = prec ? Math.min(.1, t - prec) : .016; prec = t;
      // l'image s'allège si l'appareil peine ; si cela n'y change rien (écran bridé à 30 images par seconde), elle reprend sa netteté
      if (!fige) { nb++; somme += dt; if (dt > .024) lent++; if (nb === 70) { const m = somme / 70, regle = q => { ratio = q; r.setPixelRatio(ratio); r.setSize(W, H, false); }; if (moyAv && m > moyAv * .9) { regle(plein); fige = true; } else if (lent > 28 && ratio > .8) { moyAv = m; regle(Math.max(.8, ratio * .75)); } else moyAv = 0; nb = lent = somme = 0; } }
      if (ouv < 1) { debutO ||= t + .8; capotA(p > .1 ? Math.min(1, ouv + dt * 2) : Math.max(ouv, Math.min(1, (t - debutO) / 2.4))); }
      if (ouv >= 1 && demarre < 1) { demarre = Math.min(1, demarre + dt * (p > .1 ? 1.6 : .42)); if (t - peintA > .07 || demarre === 1) { peintA = t; decran(); } }
      if (zt !== versT) { zt = versT > zt ? Math.min(1, zt + dt / 1.15) : Math.max(0, zt - dt / .95); if (zt === versT) { arrive?.(); arrive = null; } }
      ecranTel(dt, p); sx += (mx - sx) * .05; sy += (my - sy) * .05;
      vapeur.forEach((s, i) => { const u = (t * .13 + s.userData.d) % 1; s.position.set(-3.45 + Math.sin(u * 5 + i) * .1 * u, .6 + u * 1.1, .5); s.scale.setScalar(.2 + u * .5); s.material.opacity = Math.sin(Math.PI * u) * .1; });
      voyants.forEach((l, i) => l.visible = i % 5 === 0 || Math.sin(t * (3 + i % 5) + i * 2) > -.4); signaux.forEach(b => { const u = (t * .28 + b.userData.d) % 1 * 3, c = Math.min(2, Math.floor(u)), A = noeuds[c], B = noeuds[c + 1], z = b.userData.k + Math.floor(t * .28 + b.userData.d); b.position.lerpVectors(A[(z + c) % A.length], B[(z + c + 1) % B.length], u - c); });
      enc.visible = p < .985; mEnc.opacity = cam_.material.opacity = mIle.opacity = mOeil.opacity = Math.max(0, Math.min(1, (.98 - p) / .1));
      if (cadres.visible !== p > .24) { cadres.visible = p > .24; ombresC.forEach(o => o.visible = cadres.visible); r.shadowMap.needsUpdate = true; }   // posés à gauche, hors champ quand ils apparaissent : ils passeraient derrière le nom
      for (const x of souleve) { x.v += ((survol === x.n && !versT && !zt ? 1 : 0) - x.v) * .14; x.o.position.y = x.y + x.v * .09; }
      // le Mac se déverrouille tout seul quand on s'approche
      const but = p > .6 ? 0 : verrou; if (verrou > 0 && but === 0) { verrou = Math.max(0, verrou - dt * 1.7); decran(); }
      { const b = choixN ?? selonHeure(); nuit += (b - nuit) * Math.min(1, dt * 2.6); if (Math.abs(b - nuit) < .002) nuit = b; }
      ambiance(p, zt); const pl = camera(p, t);
      etincelles.visible = pl > 0; if (pl > 0) { const a = etincelles.geometry.attributes.position; const e_ = auTel() ? vitreTel : ecran, ke = auTel() ? .3 : 1; e_.updateWorldMatrix(true, false); for (let i = 0; i < jet.length; i++) { const [x, y, d, v] = jet[i], u = (pl * v * 1.5 + d) % 1, w = 1 + u * 1.4; pc2.set(x * w * ke, y * w * ke, u * 6 * ke).applyMatrix4(e_.matrixWorld); a.setXYZ(i, pc2.x, pc2.y, pc2.z); } a.needsUpdate = true; etincelles.material.opacity = Math.sin(Math.PI * Math.min(1, pl * 1.08)) ** 2 * .6; }
      r.render(S, cam);
    }
  };
}
