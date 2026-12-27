// Un effet par application : il se joue en grand à l'ouverture, puis continue doucement dans l'en-tête.
const alea = n => { let s = n * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; };
const doux = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const TAU = Math.PI * 2;

const dessins = {
  // le cahier : des lignes s'écrivent, des pièces flottent
  lkarne(g, W, H, t) {
    const pas = 34; g.lineWidth = 1.2;
    for (let i = 0, y = 26; y < H; i++, y += pas) { const l = doux(t * 2.2 - i * .06); g.strokeStyle = '#ffffff20'; g.beginPath(); g.moveTo(0, y); g.lineTo(W * l, y); g.stroke(); }
    const r = alea(4); for (let i = 0; i < 11; i++) { const x = r() * W, v = .012 + r() * .02, R = 9 + r() * 17, y = H * (1.15 - ((r() + t * v) % 1.3)), k = Math.cos(t * (.7 + r()) + i), a = doux(t * 1.5 - .2);
      g.save(); g.translate(x, y); g.scale(Math.max(.12, Math.abs(k)), 1); g.globalAlpha = a * .6; g.fillStyle = '#f6c445'; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.strokeStyle = '#a87308'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, R * .76, 0, TAU); g.stroke(); g.restore(); }
  },
  // la ville : les rues s'allument, puis les signalements tombent sur la carte
  medinaty(g, W, H, t) {
    const r = alea(11), n = 13, u = Math.max(W, H * 1.4) / n * .98, ox = W * .5, oy = H * .5 - n * u * .25;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const h0 = 12 + r() * u * 1.15, d = Math.hypot(i - n / 2, j - n / 2), k = doux(t * 2 - d * .13), h = h0 * k, x = ox + (i - j) * u * .5, y = oy + (i + j) * u * .25, w = u * .36, q = w * .5; r();
      if (k <= 0) continue; g.globalAlpha = k * .5;
      g.fillStyle = '#5f8dff'; g.beginPath(); g.moveTo(x, y - h - q); g.lineTo(x + w, y - h); g.lineTo(x, y - h + q); g.lineTo(x - w, y - h); g.fill();
      g.fillStyle = '#0d318f'; g.beginPath(); g.moveTo(x - w, y - h); g.lineTo(x, y - h + q); g.lineTo(x, y + q); g.lineTo(x - w, y); g.fill();
      g.fillStyle = '#1740b0'; g.beginPath(); g.moveTo(x + w, y - h); g.lineTo(x, y - h + q); g.lineTo(x, y + q); g.lineTo(x + w, y); g.fill();
      g.fillStyle = '#ffe3a1'; for (let f = 0; f < h / 13 - 1; f++) if ((i * 7 + j * 3 + f * 5) % 4 && Math.sin(t * .6 + i * 5 + j * 9 + f) > -.7) { g.globalAlpha = k * .7; g.fillRect(x - w * .62, y - h + q * .5 + 6 + f * 13, 3.5, 5); g.fillRect(x + w * .38, y - h + q * .7 + 6 + f * 13, 3.5, 5); } }
    [[3, 6, '#ffb23e'], [8, 3, '#ff6b5e'], [6, 9, '#5ce0a0'], [10, 7, '#ffb23e'], [5, 2, '#5ce0a0'], [9, 10, '#ff6b5e']].forEach(([i, j, c], k) => { const a = t - .55 - k * .1; if (a < 0) return; const x = ox + (i - j) * u * .5, y = oy + (i + j) * u * .25 - u * .7, b = 1 - doux(a * 4), o = (a * .5 + k * .3) % 1;
      g.globalAlpha = (1 - o) * .8; g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 26, 34 * o, 17 * o, 0, 0, TAU); g.stroke();
      g.globalAlpha = Math.min(1, a * 6); g.fillStyle = c; const Y = y - b * 160; g.beginPath(); g.arc(x, Y, 12, Math.PI * .85, Math.PI * .15); g.quadraticCurveTo(x + 7, Y + 14, x, Y + 26); g.quadraticCurveTo(x - 7, Y + 14, x - 12 * .89, Y + 5.4); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, Y, 4.6, 0, TAU); g.fill(); });
  },
  // la voix part du centre et trouve les pros autour
  mawjoud(g, W, H, t) {
    const X = W / 2, Y = H / 2, a = 1 - doux((t - .55) * 4) * .72; g.fillStyle = '#fff'; g.globalAlpha = a;
    for (let i = -14; i <= 14; i++) { const e = Math.exp(-i * i / 60), h = (8 + 66 * e * Math.abs(Math.sin(t * 9 + i * .9) * Math.sin(t * 3.1 + i * .4))) * doux(t * 6); g.beginPath(); g.roundRect(X + i * 11 - 3, Y - h / 2, 6, h, 3); g.fill(); }
    const L = Math.hypot(W, H) / 2; g.strokeStyle = '#3fd8bd'; g.lineWidth = 2;
    for (let k = 0; k < 4; k++) { const o = ((t - .4) * .34 + k * .25); if (o < k * .25) continue; const q = o % 1; g.globalAlpha = (1 - q) * .55; g.beginPath(); g.arc(X, Y, 50 + q * L, 0, TAU); g.stroke(); }
    const r = alea(23); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + r() * .4, d = L * (.36 + r() * .48), x = X + Math.cos(an) * d, y = Y + Math.sin(an) * d * .74, s = doux((t - .45 - d / L * .7) * 5); if (!s) continue;
      g.globalAlpha = s * .22; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + (x - X) * s, Y + (y - Y) * s); g.stroke(); g.globalAlpha = s; g.fillStyle = i % 3 ? '#3fd8bd' : '#fff'; g.beginPath(); g.arc(x, y, Math.max(0, 8 * s + Math.sin(t * 2 + i) * 1.2 * s), 0, TAU); g.fill(); }
  },
  // le battement de cœur traverse l'écran
  hospa(g, W, H, t) {
    g.strokeStyle = '#ffffff14'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x < W; x += 28) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 0; y < H; y += 28) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke();
    const per = Math.min(420, W * .5), A = Math.min(H * .28, 150), f = x => { const u = (x % per) / per, b = (c, l, a) => a * Math.exp(-(((u - c) / l) ** 2)); return b(.3, .03, .16) + b(.425, .011, -.2) + b(.455, .012, 1) + b(.488, .013, -.42) + b(.65, .045, .24); };
    const v = W * .85, tete = t * v, Y = H * .56;
    g.lineJoin = 'round'; for (const [l, c] of [[12, '#7fe3ff22'], [3.2, '#d8f6ff']]) { g.lineWidth = l; g.strokeStyle = c; for (let s = 0; s < 2; s++) { const T = tete % W, tour = Math.floor(tete / W); g.beginPath(); const a = s ? 0 : T + 60, b = s ? T : W; if (!s && !tour) continue; if (b <= a) continue; for (let x = a; x <= b; x += 3) { const y = Y - f(x) * A; x === a ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); } }
    const X = tete % W, y = Y - f(X) * A, h = g.createRadialGradient(X, y, 0, X, y, 40); h.addColorStop(0, '#fff'); h.addColorStop(.2, '#a9ecffcc'); h.addColorStop(1, '#a9ecff00'); g.fillStyle = h; g.fillRect(X - 40, y - 40, 80, 80);
  }
};

// Anime un canvas avec le dessin d'une application. Renvoie une fonction pour l'arrêter.
export function animer(id, cv, ambiance) {
  const f = dessins[id]; if (!f) return () => {};
  let r = 0, t0 = 0, vivant = true; const g = cv.getContext('2d'), d = Math.min(devicePixelRatio, 1.5);
  const pas = t => { if (!vivant) return; r = requestAnimationFrame(pas); t0 ||= t; const W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); f(g, W, H, (t - t0) / 1000 + (ambiance ? 1.6 : 0)); g.globalAlpha = 1; };
  r = requestAnimationFrame(pas); return () => { vivant = false; cancelAnimationFrame(r); };
}

// L'ouverture : le décor propre à chaque application. Durée en ms, 0 s'il n'y en a pas.
export function ouverture(id, boite) {
  boite.className = 'intro'; boite.innerHTML = '';
  if (dessins[id]) { boite.innerHTML = '<canvas></canvas>' + (id === 'lkarne' ? '<div class="cahier"><i></i><i></i><i></i><i></i></div>' : ''); boite.className = 'intro joue'; const stop = animer(id, boite.firstChild); return [id === 'hospa' ? 1300 : 1250, stop]; }
  if (id === 'contact') { boite.innerHTML = '<div class="enveloppe"><s></s><i></i><b></b><u></u></div>'; boite.className = 'intro joue'; return [1150, () => {}]; }
  return [0, () => {}];
}

// Effet « génie » : la fenêtre est aspirée vers le Dock (ou en sort).
export function genie(el, cible, versDock, ms) {
  const b = el.getBoundingClientRect(), n = 12, etapes = [], tx = cible.x + cible.width / 2 - b.x, tw = cible.width * .42;
  for (let k = 0; k <= 18; k++) { const e = k / 18, G = [], D = [];
    for (let i = 0; i <= n; i++) { const v = i / n, p = doux(e * 2.1 - (1 - v) * .95); G.push(`${(p * (tx - tw)).toFixed(1)}px ${v * 100}%`); D.unshift(`${(b.width + p * (tx + tw - b.width)).toFixed(1)}px ${v * 100}%`); }
    const c = doux((e - .3) / .7); etapes.push({ offset: e, clipPath: `polygon(${[...G, ...D].join(',')})`, transform: `translateY(${c * (cible.y + cible.height * .7 - b.bottom)}px) scaleY(${1 - c * .95})`, opacity: e > .92 ? 1 - (e - .92) * 9 : 1 }); }
  el.style.transformOrigin = '50% 100%';
  const f = versDock ? etapes : etapes.reverse().map((x, i) => ({ ...x, offset: i / 18 }));
  return el.animate(f, { duration: ms, easing: versDock ? 'cubic-bezier(.4,0,.7,1)' : 'cubic-bezier(.2,.6,.3,1)', fill: versDock ? 'forwards' : 'none' });
}

// Sur le téléphone, l'application sort de son icône et y retourne.
export function zoomIcone(el, cible, ferme, ms) {
  const W = innerWidth, H = innerHeight, k = cible.width / W, x = cible.x + cible.width / 2 - W / 2, y = cible.y + cible.width / 2 - H / 2, c = (1 - W / H) * 50, petit = { transform: `translate(${x}px,${y}px) scale(${k})`, clipPath: `inset(${c}% 0 round ${W * .23}px)` }, grand = { transform: 'none', clipPath: 'inset(0% 0 round 44px)' };
  const e = ferme ? [{ ...grand, translate: el.style.translate || '0px 0px', scale: el.style.scale || '1', opacity: 1 }, { opacity: 1, offset: .7 }, { ...petit, translate: '0px 0px', scale: '1', opacity: 0 }] : [{ ...petit, opacity: 0 }, { opacity: 1, offset: .25 }, { ...grand, opacity: 1 }];
  el.style.transformOrigin = '50% 50%'; return el.animate(e, { duration: ms, easing: ferme ? 'cubic-bezier(.3,.7,.3,1)' : 'cubic-bezier(.2,.9,.25,1)', fill: ferme ? 'forwards' : 'none' });
}
