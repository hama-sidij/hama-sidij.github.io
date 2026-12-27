// Les petites versions utilisables des applications. Données inventées, rien ne sort du navigateur.
import modele from './modele.js';
const el = (h, p) => { const d = document.createElement('div'); d.innerHTML = h; const n = d.firstElementChild; p?.append(n); return n; };
const minuteurs = () => { const l = new Set(); return { dans: (f, ms) => l.add(setTimeout(f, ms)), stop: () => l.forEach(clearTimeout) }; };
const nb = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' ');

export const essais = {
  lkarne(c, T) {
    const cl = [['A', 1200], ['B', 0], ['C', 4600]].map(([n, s]) => ({ n: `${T.client} ${n}`, s })), MAX = 5000; let ici = 0, m = 200, vu = 0, r;
    c.innerHTML = `<div class="lk"><div class="lk-total"><small>${T.du}</small><b dir="ltr"></b><em></em></div><div class="lk-clients"></div><div class="lk-act"><div class="puces" dir="ltr">${[100, 200, 500, 1000].map(x => `<button data-m="${x}">${nb(x)}</button>`).join('')}</div><button class="gros dette">${T.dette}</button><button class="gros paie">${T.paiement}</button></div></div>`;
    const total = c.querySelector('.lk-total b'), alerte = c.querySelector('em'), l = c.querySelector('.lk-clients');
    const compter = () => { cancelAnimationFrame(r); const but = cl.reduce((s, x) => s + x.s, 0), pas = () => { vu += (but - vu) * .2; if (Math.abs(but - vu) < 1) vu = but; total.textContent = nb(vu) + ' MRU'; if (vu !== but) r = requestAnimationFrame(pas); }; pas(); };
    const voir = () => { l.innerHTML = cl.map((x, i) => `<button data-c="${i}" aria-pressed="${i === ici}"><span>${x.n}</span><b dir="ltr">${x.s ? nb(x.s) + ' MRU' : T.soldes}</b><i style="width:${Math.min(100, x.s / MAX * 100)}%" class="${x.s > MAX ? 'trop' : ''}"></i></button>`).join(''); c.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.m === m)); alerte.textContent = cl[ici].s > MAX ? `${cl[ici].n} : ${T.plafond}` : ''; compter(); };
    c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) ici = +b.dataset.c; else if (b.dataset.m) m = +b.dataset.m; else if (b.classList.contains('dette')) cl[ici].s += m; else cl[ici].s = Math.max(0, cl[ici].s - m); voir(); };
    voir(); return () => cancelAnimationFrame(r);
  },
  medinaty(c, T) {
    const M = minuteurs(), coul = ['#ff9f43', '#4da3ff', '#ffd23f', '#38c98b']; let cat = 0, n = 0; const L = [];
    const rues = '<g stroke="#fff" stroke-linecap="round" fill="none"><path stroke-width="16" d="M-10 90C120 70 220 130 400 96S560 60 620 70M150-10c10 120-30 200 10 350M420-10c-20 130 40 190 0 350"/><path stroke-width="8" d="M-10 210h640M60-10v350M280-10v350M530-10v350M-10 280l640-30M-10 30l640 10"/></g><path d="M300 120h100v78H300z" fill="#bfe5c4"/><path d="M180 222h84v42h-84z" fill="#bfe5c4"/><path d="M450 224c40-20 90 0 180-14v130H440z" fill="#a9d5f5"/>';
    c.innerHTML = `<div class="md"><div class="puces">${T.cats.map((x, i) => `<button data-k="${i}"><i style="background:${coul[i]}"></i>${x}</button>`).join('')}</div><div class="plan" dir="ltr"><svg viewBox="0 0 620 330" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#e8edf3" d="M0 0h620v330H0z"/>${rues}</svg><p>${T.touche}</p></div><ul class="suivi"></ul></div>`;
    const plan = c.querySelector('.plan'), ul = c.querySelector('ul'), puces = () => c.querySelectorAll('[data-k]').forEach((b, i) => b.setAttribute('aria-pressed', i === cat)); puces();
    const ajouter = (x, y) => { const k = cat, id = ++n; plan.classList.add('fait'); const p = el(`<span class="epingle" style="left:${x * 100}%;top:${y * 100}%;--k:${coul[k]}"><b>${id}</b></span>`, plan), li = el(`<li><b>${id}</b><span>${T.cats[k]}</span><em data-s="0">${T.statuts[0]}</em></li>`); ul.prepend(li); L.push([p, li]); if (L.length > 4) L.shift().forEach(z => z.remove());
      const st = s => { const m = li.querySelector('em'); m.textContent = T.statuts[s]; m.dataset.s = s; p.dataset.s = s; }; M.dans(() => st(1), 1600); M.dans(() => st(2), 4200); };
    c.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { cat = +b.dataset.k; puces(); return; } if (plan.contains(e.target)) { const r = plan.getBoundingClientRect(); ajouter((e.clientX - r.x) / r.width, (e.clientY - r.y) / r.height); } };
    c.montrer = () => { [[.3, .4, 2], [.62, .3, 1], [.47, .75, 0]].forEach(([x, y, k], i) => M.dans(() => { cat = k; puces(); ajouter(x, y); }, i * 550)); }; return M.stop;
  },
  mawjoud(c, T) {
    const M = minuteurs(); let k = 0;
    const depart = () => { M.stop(); c.innerHTML = `<div class="mj"><b class="q">${T.besoin}</b><div class="puces">${T.metiers.map((x, i) => `<button data-k="${i}" aria-pressed="${i === k}">${x}</button>`).join('')}</div><button class="gros envoi">${T.envoyer}</button><div class="offres" aria-live="polite"></div></div>`; };
    const envoyer = () => { const o = c.querySelector('.offres'); c.querySelector('.envoi').disabled = true; o.innerHTML = `<p class="radar"><i></i><i></i><i></i>${T.cherche}</p>`; const prix = [[600, 850, 500], [700, 550, 900], [400, 650, 500]][k];
      M.dans(() => { o.innerHTML = ''; prix.forEach((p, i) => M.dans(() => el(`<div class="offre"><span class="rond">${T.metiers[k][0]}</span><span><b>${T.pro} ${i + 1}</b><small>${T.dispo[i]}</small></span><b dir="ltr">${p} MRU</b><button data-o="${i}">${T.choisir}</button></div>`, o), i * 420)); }, 1700); };
    c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { k = +b.dataset.k; depart(); } else if (b.classList.contains('envoi')) envoyer(); else if (b.dataset.o) { M.stop(); c.querySelector('.offres').innerHTML = `<p class="choisi"><svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="19" fill="#1fae95"/><path d="M11 21l6 6 12-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg><b>${T.choisi} ${T.pro} ${+b.dataset.o + 1}</b><button class="re">${T.refaire}</button></p>`; } else if (b.classList.contains('re')) depart(); };
    depart(); return M.stop;
  },
  hospa(c, T) {
    const pris = new Set(['0-1', '1-0', '2-2', '3-1']), h = ['09:00', '11:00', '15:00']; let choix = '', stock = 7;
    const voir = () => { c.innerHTML = `<div class="hs"><div><b class="q">${T.creneau}</b><div class="agenda">${T.jours.map((j, a) => `<div><small>${j}</small>${h.map((x, b) => { const k = `${a}-${b}`; return `<button data-h="${k}" ${pris.has(k) ? 'disabled' : ''} aria-pressed="${k === choix}" dir="ltr">${x}</button>`; }).join('')}</div>`).join('')}</div><p class="ok" aria-live="polite">${choix ? `${T.pris} : ${T.jours[choix[0]]} ${h[choix[2]]}` : ''}</p></div><div><b class="q">${T.stock}</b><p class="stock ${stock < 5 ? 'bas' : ''}"><b>${stock}</b> ${T.boites}</p><div class="jauge"><i style="width:${stock * 10}%" class="${stock < 5 ? 'bas' : ''}"></i></div><button class="gros don" ${stock ? '' : 'disabled'}>${T.donner}</button><p class="ko" aria-live="polite">${stock < 5 ? T.alerte : ''}</p></div></div>`; };
    c.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.h) { choix = b.dataset.h; voir(); c.querySelector(`[data-h="${choix}"]`).focus({ preventScroll: true }); } else { stock--; voir(); c.querySelector('.don').focus({ preventScroll: true }); } }; voir();
  }
};

/* ---- le réseau qui lit les chiffres ---- */
// Même préparation que pendant l'entraînement : recadrer, centrer dans un carré, réduire en 12 x 12.
export function preparer(a, W) {
  let x0 = W, x1 = -1, y0 = W, y1 = -1; for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (a[y * W + x] > .25) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < 0) return null; const w = x1 - x0 + 1, h = y1 - y0 + 1, n = Math.max(w, h), ox = x0 - ((n - w) >> 1), oy = y0 - ((n - h) >> 1), v = new Float32Array(144); let max = 1e-6;
  for (let j = 0; j < 120; j++) for (let i = 0; i < 120; i++) { const x = ox + Math.floor(i * n / 120), y = oy + Math.floor(j * n / 120); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) v[Math.floor(j / 10) * 12 + Math.floor(i / 10)] += a[y * W + x] / 100; }
  for (const q of v) max = Math.max(max, q); return v.map(q => q / max);
}
export function predire(v) {
  const { w1, b1, w2, b2 } = modele, c = b1.map((b, j) => { let s = b; for (let i = 0; i < 144; i++) s += v[i] * w1[i * 40 + j]; return Math.max(0, s); }), o = b2.map((b, k) => c.reduce((s, x, j) => s + x * w2[j * 10 + k], b)), m = Math.max(...o), e = o.map(x => Math.exp(x - m)), t = e.reduce((s, x) => s + x); return e.map(x => x / t);
}
export function ia(c, T) {
  const cv = c.querySelector('.ardoise canvas'), g = cv.getContext('2d', { willReadFrequently: true }), dit = c.querySelector('.dit'), B = [...c.querySelectorAll('.barres>div')], v12 = c.querySelector('.vu12').getContext('2d'), M = minuteurs(); let p = null, r = 0;
  c.querySelector('.mention').textContent = T.note(modele.justes, modele.test); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 28; g.strokeStyle = '#fff';
  const lire = () => { r = 0; const d = g.getImageData(0, 0, 280, 280).data, a = new Float32Array(140 * 140); for (let y = 0; y < 140; y++) for (let x = 0; x < 140; x++) a[y * 140 + x] = d[(y * 2 * 280 + x * 2) * 4 + 3] / 255;
    const v = preparer(a, 140), i = v12.createImageData(12, 12), o = v && predire(v); for (let k = 0; k < 144; k++) i.data.set([255, 255, 255, v ? v[k] * 255 : 0], k * 4); v12.putImageData(i, 0, 0);
    const n = o ? o.indexOf(Math.max(...o)) : -1; B.forEach((b, k) => { b.firstChild.style.height = (o ? Math.max(2, o[k] * 100) : 2) + '%'; b.classList.toggle('max', k === n); }); dit.innerHTML = o ? `${o[n] > .6 ? T.pense : T.hesite} <b>${n}</b>` : T.attend; };
  const bientot = () => r ||= requestAnimationFrame(lire), trait = (a, b) => { g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + .01, b[1]); g.stroke(); bientot(); }, ou = e => { const q = cv.getBoundingClientRect(); return [(e.clientX - q.x) / q.width * 280, (e.clientY - q.y) / q.height * 280]; };
  const effacer = () => { M.stop(); g.clearRect(0, 0, 280, 280); lire(); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); M.stop(); cv.setPointerCapture(e.pointerId); p = ou(e); trait(p, p); }); cv.addEventListener('pointermove', e => { if (p) for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const q = ou(x); trait(p, q); p = q; } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => p = null);
  c.querySelector('.efface').onclick = effacer; lire();
  // la visite guidée dessine un 3 toute seule
  c.montrer = () => { effacer(); const P = []; for (let i = 0; i <= 22; i++) { const a = -2.5 + i / 22 * 3.9; P.push([135 + 48 * Math.cos(a), 92 + 44 * Math.sin(a)]); } for (let i = 0; i <= 24; i++) { const a = -1.35 + i / 24 * 3.9; P.push([135 + 54 * Math.cos(a), 188 + 52 * Math.sin(a)]); } P.slice(1).forEach((q, i) => M.dans(() => trait(P[i], q), 300 + i * 38)); };
  return () => { M.stop(); cancelAnimationFrame(r); };
}
