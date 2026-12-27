// Le système du Mac : bureau, Dock, menus, fenêtres et recherche.
import { t, projets, pages, trouver, langue, CV, MAIL, rond } from './data.js';
import { icones } from './icones.js';
import { html, monter } from './contenu.js';
import { animer, ouverture, genie, zoomIcone } from './effets.js';

const $ = i => document.getElementById(i), root = document.documentElement;
export const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const mobile = () => matchMedia('(max-width:760px),(max-height:480px)').matches;
export const auTel = () => mobile() && innerHeight > innerWidth;   // un téléphone tenu droit : le voyage finit dans l'iPhone
const LOGO = document.querySelector('link[rel=icon]').href;
export const iph = new URLSearchParams(location.search).has('iphone');   // la page est affichée dans l'iPhone de la scène
const garde = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch {} };
let S;   // ce que la page fournit : surMac(), entrer(), sortir(), langue(l), visite(), fond(i), sombre(b)
const BARRE = 30;

/* ---- bureau, Dock ---- */
const bouton = (id, nom, src, cl = '') => `<button data-open="${id}" class="${cl}" aria-label="${nom}"><img src="${src}" alt="" width="256" height="256" draggable="false"><span>${nom}</span></button>`;
const app = (id, cl) => { const p = trouver(id); return bouton(id, p.nom, p.icone, cl); };
let dans = [], tailles = [], dx = null, dockVif = false, repos = null;
export function dessinerBureau() {
  const P = projets.map(p => p.id);
  $('apps').innerHTML = P.map(i => app(i, 'p')).join('') + bouton('projets', t.ui.projets, icones.dossier, 'f') + bouton('cv', 'CV.pdf', icones.cv, 'f') + bouton('lisez', t.ui.lisez, icones.lisez, 'f') + ['parcours', 'photos', 'certificats', 'ia', 'competences', 'reglages', 'moi'].map(i => app(i, 'a')).join('');
  $('dock').innerHTML = app('projets') + `<button data-lance class="x" aria-label="Launchpad"><img src="${icones.launchpad}" alt="" width="256" height="256" draggable="false"><span>Launchpad</span></button>` + app('safari') + app('contact') + ['photos', 'parcours', 'certificats', 'competences', 'ia'].map(i => app(i, 'x')).join('') + app('cv') + app('moi', 'x') + app('reglages', 'x') + '<hr>' + P.map(i => app(i, 'x')).join('') + '<hr>' + app('corbeille', 'x');
  $('chercheur').querySelector('span').textContent = t.ui.recherche;
  dans = [...$('dock').querySelectorAll('button')]; tailles = dans.map(() => 1);
  barreMenus();
  $('langue').textContent = langue.toUpperCase(); $('langue').setAttribute('aria-label', t.nomLangue); for (const [i, n] of [['wifi', t.ui.wifi], ['bat', t.ui.batterie], ['centre', t.ui.centre], ['loupe', t.ui.recherche]]) $(i).setAttribute('aria-label', n);
  actifs(); heure();
}
function barreMenus() {
  $('menus').innerHTML = menus().map((m, i) => `<button data-menu="${i}" aria-haspopup="menu" aria-expanded="false"${i === 1 ? ' class="gras"' : ''}>${i ? m.nom : `<img src="${LOGO}" alt="${t.ui.apropos}" width="20" height="20">`}</button>`).join('');
}
export function heure() {
  const d = new Date(), c = $('clock'), h = d.toLocaleTimeString(t.code, { hour: '2-digit', minute: '2-digit', hour12: false });
  c.innerHTML = `<i>${d.toLocaleDateString(t.code, { weekday: 'short', day: 'numeric', month: 'short' })}</i> <b>${h}</b>`; c.dataset.jour = d.toLocaleDateString(t.code, { weekday: 'long', day: 'numeric', month: 'long' }); c.dataset.dir = t.dir;
  $('w-h').textContent = h; $('w-long').textContent = c.dataset.jour; $('w-jour').textContent = d.toLocaleDateString(t.code, { weekday: 'long' }); $('w-num').textContent = d.getDate(); $('w-mois').textContent = d.toLocaleDateString(t.code, { month: 'long' });
}
function vagueDock() {
  const D = $('dock'); repos ||= dans.map(b => { const r = b.getBoundingClientRect(); return r.x + r.width / 2; }); const c = repos; let reste = 0;
  dans.forEach((b, i) => { const but = dx === null ? 1 : 1 + dock.g * Math.exp(-(((c[i] - dx) / 78) ** 2)); tailles[i] += (but - tailles[i]) * .28; reste = Math.max(reste, Math.abs(but - tailles[i])); b.style.setProperty('--s', tailles[i].toFixed(3)); });
  // l'icône visée reste sous la souris pendant que le Dock grandit
  if (dx !== null) { const L = dans[0].offsetWidth / tailles[0]; let g = 0, d = 0; c.forEach((x, i) => { const p = (tailles[i] - 1) * L, f = Math.max(0, Math.min(1, (dx - x) / L + .5)); g += p * f; d += p * (1 - f); }); D.style.translate = `${(d - g) / 2}px`; } else D.style.translate = `${(parseFloat(D.style.translate) || 0) * .72}px`;
  if (dx === null && reste < .004) { dans.forEach((b, i) => { tailles[i] = 1; b.style.removeProperty('--s'); }); $('dock').style.translate = ''; repos = null; dockVif = false; return; }
  requestAnimationFrame(vagueDock);
}
// taille du Dock et agrandissement, réglables
const dock = { t: Math.max(.75, Math.min(1.35, +(garde('dock') ?? 1) || 1)), g: garde('loupe') === '0' ? 0 : .42 };
const poserDock = o => { Object.assign(dock, o); root.style.setProperty('--td', dock.t); garde('dock', dock.t); garde('loupe', dock.g ? 1 : 0); return dock; }; root.style.setProperty('--td', dock.t);
const actifs = () => dans.forEach(b => b.classList.toggle('actif', F.has(b.dataset.open)));

/* ---- les fenêtres ---- */
const F = new Map(); let devant = null, z = 10, rang = 0;
const TAILLES = { projets: [900, 560], parcours: [960, 680], competences: [760, 500], certificats: [980, 560], cv: [880, 780], contact: [1000, 600], safari: [1120, 720], photos: [1040, 660], ia: [840, 560], corbeille: [460, 320], lisez: [600, 460], reglages: [840, 560], moi: [640, 690] }, UNIES = ['projets', 'photos', 'contact', 'reglages'];   // barre latérale jusqu'en haut
const visibles = () => [...F.values()].filter(f => !f.mini && !f.part).sort((a, b) => b.z - a.z);
export const ouvertes = () => visibles().length;
export const premier = () => devant;
const alias = { certifications: 'certificats', bureau: 'projets' };   // adresses de l'ancien site, encore utilisées par medinaty.html
export const cible = () => { const h = decodeURIComponent(location.hash.slice(1)); return alias[h] || h; };
const existe = id => id === 'lisez' || !!trouver(id);
const titre = id => id === 'lisez' ? t.ui.lisez : trouver(id).nom;
function origine(id) {   // d'où sort la fenêtre : son icône dans le Dock, sinon le bas de l'écran
  const b = S.surMac() && [...document.querySelectorAll(`#dock [data-open="${id}"],#apps [data-open="${id}"]`)].map(x => x.getBoundingClientRect()).find(r => r.width && r.y > 0 && r.bottom < innerHeight + 5);
  return b || new DOMRect(innerWidth / 2 - 30, innerHeight - 40, 60, 40);
}
function etat() {
  const v = visibles(), m = mobile(); if (!v.some(f => f.id === devant)) devant = v[0]?.id || null;
  for (const f of F.values()) { const a = f.id === devant; if (f.el.classList.toggle('devant', a) !== f.actif) { f.actif = a; f.anime?.(); f.anime = null; const c = f.corps.querySelector('.head canvas'); if (a && c && !calme) f.anime = animer(f.id, c, true); } }
  const libre = S.surMac() && !m; root.classList.toggle('lock', v.length > 0 && !libre); $('hero').inert = v.length > 0 && !S.surMac(); root.classList.toggle('plein', v.length > 0 && m);
  if (barreDe !== devant) { barreDe = devant; barreMenus(); if (iph) parent.postMessage({ suite: devant || '' }, '*'); } actifs();
}
let barreDe = null; const adresse = () => { try { history.replaceState(null, '', devant && devant !== 'lisez' ? '#' + devant : location.pathname + location.search); } catch {} };
export function avant(id, ecrire = true) { const f = F.get(id); if (!f || f.mini) return; f.z = ++z; f.el.style.zIndex = z; if (devant !== id) { devant = id; etat(); if (ecrire) adresse(); } }

function remplir(f) {
  f.stop?.(); f.anime?.(); f.anime = null; f.actif = null; const p = trouver(f.id);
  f.el.style.setProperty('--c', p?.c || '#0d5a60'); f.el.setAttribute('aria-label', titre(f.id)); f.el.querySelector('.titre').textContent = titre(f.id);
  f.el.querySelectorAll('.feux button').forEach((b, i) => b.setAttribute('aria-label', [t.ui.fermer, t.ui.reduire, t.ui.agrandir][i])); f.el.querySelector('.accueil').setAttribute('aria-label', t.ui.fermer);
  f.corps.innerHTML = html(f.id); f.stop = monter(f.id, f.corps, { ouvrir, langue: S.langue, visite: S.visite, sombre: S.sombre, fermer: () => fermer(f.id), mobile: mobile(), menuPret: m => { f.menu = m; }, fond: S.fond, langues: S.langues, dock: poserDock, lumiere: regler, contexte: (e, l) => { e.preventDefault(); e.stopPropagation(); if (!mobile()) derouler(null, l, e.clientX, e.clientY); }, coup: coupOeil });
  f.voir?.disconnect(); if (!calme) { f.voir = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); f.voir.unobserve(e.target); } }), { root: f.corps, threshold: .1 }); f.corps.querySelectorAll('.feat>div,.row figure,.part h3,.plain>*,.certs figure').forEach(e => { e.classList.add('entre'); e.style.setProperty('--i', [...e.parentNode.children].indexOf(e)); f.voir.observe(e); }); }
}
function creer(id) {
  const el = document.createElement('section'); el.className = 'win app-' + id + (UNIES.includes(id) ? ' uni' : ''); el.setAttribute('role', 'dialog'); el.tabIndex = -1;
  el.innerHTML = '<div class="top"><span class="feux"><button></button><button></button><button></button></span><b class="titre"></b></div><div class="corps" tabindex="-1"></div><div class="intro" aria-hidden="true"></div><i class="prise e"></i><i class="prise s"></i><i class="prise se"></i><button class="accueil"></button>';
  const f = { id, el, corps: el.querySelector('.corps'), intro: el.querySelector('.intro'), z: 0 }; F.set(id, f); $('fenetres').append(el);
  const mac = S.surMac(), haut = mac ? BARRE + 8 : 20, bas = mac ? $('dock').offsetHeight + 24 : 20, H = innerHeight - haut - bas, [w, h] = TAILLES[id] || [1120, 760], L = Math.min(w, innerWidth - 40), M = Math.min(h, H), n = rang++ % 6;
  const dec = mac ? 30 : 0; Object.assign(el.style, { width: L + 'px', height: M + 'px', left: Math.max(20, Math.min(innerWidth - L - 20, (innerWidth - L) / 2 - (id === 'projets' ? 20 : 70) * !!dec + n * dec)) + 'px', top: haut + Math.max(0, Math.min(H - M, (H - M) * (id === 'projets' ? .9 : .35) + n * dec * .8)) + 'px' });
  const feux = el.querySelectorAll('.feux button'); feux[0].onclick = () => fermer(id); feux[1].onclick = () => reduire(id); feux[2].onclick = () => zoom(f);
  el.querySelector('.accueil').onclick = () => fermer(id);
  el.addEventListener('pointerdown', () => avant(id), true); el.addEventListener('focusin', () => avant(id));
  el.addEventListener('wheel', e => { if (!f.corps.contains(e.target) || (f.corps.scrollHeight <= f.corps.clientHeight + 1 && !e.target.closest('.defile,textarea'))) e.preventDefault(); }, { passive: false });
  gestes(f); remplir(f); return f;
}
export function ouvrir(id, ecrire = true) {
  id = alias[id] || id; if (!existe(id)) return; $('avis').classList.remove('vu'); fermerMenu(); chercher(false);
  let f = F.get(id); const neuf = !f || f.part; if (f?.part) { f.el.remove(); f.stop?.(); F.delete(id); }
  if (mobile()) for (const g of visibles()) if (g.id !== id) detruire(g, calme ? 0 : 420);
  neLe = performance.now(); mission(false); if (neuf) f = creer(id); else if (!f.mini) { avant(id); f.corps.focus({ preventScroll: true }); return f; }
  f.mini = f.loin = false; f.el.hidden = false; devant = null; avant(id, false);
  if (!calme) {
    const b = dans.find(x => x.dataset.open === id); b?.classList.remove('saute'); b?.offsetWidth; if (neuf) b?.classList.add('saute');
    f.anim?.cancel(); f.anim = mobile() ? zoomIcone(f.el, origine(id), false, 430) : genie(f.el, origine(id), false, 480); f.anim.finished.then(() => f.anim = null, () => {});
    if (neuf) {
      const [ms, stop] = ouverture(id, f.intro); f.corps.classList.add('attend'); f.finIntro = stop;
      const pret = () => { f.corps.classList.remove('attend'); f.intro.classList.add('fin'); setTimeout(() => { stop(); f.intro.className = 'intro'; f.intro.innerHTML = ''; }, 520); };
      ms ? setTimeout(pret, ms) : requestAnimationFrame(() => requestAnimationFrame(pret));
    }
  }
  (id === 'competences' && !mobile() ? f.corps.querySelector('input') : f.corps)?.focus({ preventScroll: true });
  if (ecrire && !iph && id !== 'lisez' && cible() !== id) location.hash = id; etat(); return f;
}
function detruire(f, ms) { f.part = true; f.anime?.(); f.stop?.(); f.stop = f.anime = null; f.voir?.disconnect(); setTimeout(() => { f.el.remove(); f.finIntro?.(); if (F.get(f.id) === f) F.delete(f.id); actifs(); }, ms); }
export function fermer(id = devant) {
  const f = F.get(id); if (!f || f.part) return; const ms = calme || f.mini ? 0 : 360;
  if (ms) { f.anim?.cancel(); f.anim = mobile() ? zoomIcone(f.el, origine(id), true, ms) : genie(f.el, origine(id), true, ms); } detruire(f, ms); etat(); adresse(); const s = F.get(devant); (s ? s.corps : S.surMac() ? $('dock').querySelector(`[data-open="${id}"]`) : $('hero').querySelector('.main'))?.focus({ preventScroll: true });
}
export function fermerTout() { for (const f of [...F.values()]) if (!f.part) detruire(f, 0); etat(); adresse(); }
let neLe = 0;
export async function reduire(id = devant) {
  const f = F.get(id); if (!f || f.mini || f.part) return; if (mobile()) return fermer(id); f.mini = true; f.actif = null; f.anime?.(); f.anime = null; etat(); adresse();
  if (!calme) { f.anim?.cancel(); f.anim = genie(f.el, origine(id), true, 420); await f.anim.finished.catch(() => {}); if (!f.mini) return; f.anim?.cancel(); f.anim = null; } f.el.hidden = true;
}
// on quitte le Mac en remontant la page : les fenêtres attendent, puis reviennent quand on rentre
export function eloigner(oui) { for (const f of F.values()) if (oui ? !f.mini && !f.part : f.loin) { f.loin = oui; f.mini = oui; f.el.hidden = oui; if (oui) { f.anime?.(); f.anime = null; f.actif = null; } } etat(); if (oui) { fermerMenu(); fermerPanneau(); lancer(false); mission(false); adresse(); } }
function bouger(f, r) { f.el.classList.add('glisse'); Object.assign(f.el.style, Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v + 'px']))); setTimeout(() => f.el.classList.remove('glisse'), 380); }
const lire = f => ({ left: f.el.offsetLeft, top: f.el.offsetTop, width: f.el.offsetWidth, height: f.el.offsetHeight });
function zoom(f) { if (f.avant) { bouger(f, f.avant); f.avant = null; } else { f.avant = lire(f); bouger(f, { left: 0, top: S.surMac() ? BARRE : 0, width: innerWidth, height: innerHeight - (S.surMac() ? BARRE + $('dock').offsetHeight + 16 : 0) }); } }
function cote() { const [a, b] = visibles(); if (!a) return; const h = innerHeight - BARRE - $('dock').offsetHeight - 30, w = innerWidth / 2 - 15; bouger(a, { left: 10, top: BARRE + 8, width: w, height: h }); if (b) bouger(b, { left: innerWidth / 2 + 5, top: BARRE + 8, width: w, height: h }); }

function gestes(f) {
  const el = f.el, top = el.querySelector('.top'); let d = null;
  top.addEventListener('dblclick', e => { if (!e.target.closest('button') && !mobile()) zoom(f); });
  const debut = (e, sens) => { if (e.button || mobile() || e.target.closest('button')) return; e.preventDefault(); const r = lire(f); if (!sens && f.avant) { const k = (e.clientX - r.left) / r.width; r.width = f.avant.width; r.height = f.avant.height; r.left = e.clientX - k * r.width; f.avant = null; bouger(f, r); } d = { x: e.clientX, y: e.clientY, r, sens }; e.currentTarget.setPointerCapture(e.pointerId); $('fenetres').classList.add('tire'); };
  const suite = e => { if (!d) return; const x = e.clientX - d.x, y = e.clientY - d.y, s = el.style;
    if (!d.sens) { s.left = Math.max(100 - d.r.width, Math.min(innerWidth - 100, d.r.left + x)) + 'px'; s.top = Math.max(S.surMac() ? BARRE : 0, Math.min(innerHeight - 40, d.r.top + y)) + 'px'; const v = sousDock(e); el.classList.toggle('avale', v); }
    else { if (d.sens.includes('e')) s.width = Math.max(340, Math.min(innerWidth - d.r.left, d.r.width + x)) + 'px'; if (d.sens.includes('s')) s.height = Math.max(240, d.r.height + y) + 'px'; } };
  const fin = e => { if (!d) return; const s = d.sens, r = d.r; d = null; $('fenetres').classList.remove('tire'); el.classList.remove('avale'); if (!s && e.type === 'pointerup' && sousDock(e)) reduire(f.id).then(() => { el.style.left = r.left + 'px'; el.style.top = r.top + 'px'; }); };
  const sousDock = e => e.clientY > innerHeight - (S.surMac() ? $('dock').offsetHeight + 12 : 60);
  for (const [n, s] of [[top, ''], ...['e', 's', 'se'].map(k => [el.querySelector('.prise.' + k), k])]) { n.addEventListener('pointerdown', e => debut(e, s)); n.addEventListener('pointermove', suite); n.addEventListener('pointerup', fin); n.addEventListener('pointercancel', fin); }
  // la barre d'outils des fenêtres unies sert aussi à les déplacer
  f.corps.addEventListener('pointerdown', e => { if (e.target.closest('.tirable') && !e.target.closest('button,input,a')) debut(e, ''); }); f.corps.addEventListener('pointermove', suite); f.corps.addEventListener('pointerup', fin); f.corps.addEventListener('pointercancel', fin); f.corps.addEventListener('dblclick', e => { if (e.target.closest('.tirable') && !e.target.closest('button,input,a') && !mobile()) zoom(f); });
  // au téléphone : tirer la page vers le bas, ou la barre du bas vers le haut
  let doigt = null, tire = 0;
  el.addEventListener('touchstart', e => { tire = 0; const bas = e.target.closest('.accueil'); doigt = mobile() && e.touches.length === 1 && (bas || top.contains(e.target) || (f.corps.scrollTop <= 0 && !e.target.closest('.row,.defile,canvas,input,.essai'))) ? { y: e.touches[0].clientY, s: bas ? -1 : 1 } : null; }, { passive: true });
  el.addEventListener('touchmove', e => { if (!doigt) return; const v = (e.touches[0].clientY - doigt.y) * doigt.s; if (!tire && v < 8) { if (v < -6) doigt = null; return; } tire = Math.max(1, v); if (e.cancelable) e.preventDefault(); el.style.translate = `0 ${tire * .8 * doigt.s}px`; el.style.scale = 1 - Math.min(1, tire / 500) * .25; el.style.borderRadius = '28px'; }, { passive: false });
  const lacher = () => { if (tire > 90) { fermer(f.id); doigt = null; tire = 0; return; } else if (tire) el.animate({ translate: [el.style.translate, '0 0'], scale: [el.style.scale, 1] }, { duration: 320, easing: 'cubic-bezier(.2,1.4,.4,1)' }); if (tire) el.style.translate = el.style.scale = el.style.borderRadius = ''; doigt = null; tire = 0; };
  // la même chose à la souris, sur la barre du bas
  const ac = el.querySelector('.accueil'); let sy = null; ac.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { sy = e.clientY; ac.setPointerCapture(e.pointerId); } }); ac.addEventListener('pointermove', e => { if (sy === null) return; tire = Math.max(0, sy - e.clientY); el.style.translate = `0 ${-tire * .8}px`; el.style.scale = 1 - Math.min(1, tire / 500) * .25; el.style.borderRadius = '44px'; }); ac.addEventListener('pointerup', () => { if (sy === null) return; sy = null; if (tire > 6) { doigt = { s: -1 }; lacher(); } });
  el.addEventListener('touchend', lacher); el.addEventListener('touchcancel', lacher);
}

/* ---- Mission Control et Launchpad ---- */
let enMission = false;
export function mission(oui) {
  if (oui === enMission || mobile()) return false; const v = [...F.values()].filter(f => !f.mini && !f.part); if (oui && !v.length) return false; enMission = oui; $('desk').classList.toggle('mission', oui);
  if (!oui) { v.forEach(f => { f.el.style.transform = ''; f.el.removeAttribute('data-nom'); setTimeout(() => f.el.classList.remove('vole'), 420); }); return true; }
  const n = v.length, col = Math.ceil(Math.sqrt(n * 1.3)), li = Math.ceil(n / col), W = innerWidth - 100, H = innerHeight - BARRE - $('dock').offsetHeight - 110;
  v.sort((a, b) => a.el.offsetLeft - b.el.offsetLeft).forEach((f, i) => { const c = i % col, l = Math.floor(i / col), m = l === li - 1 ? n - col * (li - 1) : col, w = f.el.offsetWidth, h = f.el.offsetHeight, k = Math.min(.92, (W / col - 40) / w, (H / li - 50) / h), x = 50 + W / 2 + (c - (m - 1) / 2) * (W / col), y = BARRE + 40 + (l + .5) * (H / li);
    f.el.classList.add('vole'); f.el.dataset.nom = titre(f.id); f.el.style.setProperty('--k', 1 / k); f.el.style.transform = `translate(${x - f.el.offsetLeft - w / 2}px,${y - f.el.offsetTop - h / 2}px) scale(${k})`; });
  return true;
}
function dessinerLaunch(q = '') { const m = nu(q); $('launch').querySelector('div').innerHTML = [...projets, ...pages].filter(p => nu(p.nom).includes(m)).map((p, i) => `<button data-open="${p.id}" style="--i:${i}"><img src="${p.icone}" alt="" width="256" height="256" draggable="false"><span>${p.nom}</span></button>`).join('') || `<p>${t.ui.rien}</p>`; }
export function lancer(oui) { const l = $('launch'), a = l.classList.contains('vu'); if (oui === a || (oui && !S.surMac())) return false; l.classList.toggle('vu', oui); $('fenetres').classList.toggle('floue', oui); if (oui) { fermerMenu(); fermerPanneau(); mission(false); const i = l.querySelector('input'); i.value = ''; i.placeholder = t.ui.recherche; i.setAttribute('aria-label', t.ui.recherche); dessinerLaunch(); i.focus({ preventScroll: true }); } return true; }

/* ---- les panneaux de droite : Wi-Fi, batterie, centre de contrôle, calendrier ---- */
let bat = null, panneauDe = '', lumiere = 100; const regler = v => { if (v !== undefined) { lumiere = v; $('desk').style.filter = v < 100 ? `brightness(${v}%)` : ''; } return lumiere; };
export function fermerPanneau() { if (!panneauDe) return false; $('panneau').classList.remove('vu'); document.querySelectorAll('.bar [aria-expanded=true]').forEach(x => x.setAttribute('aria-expanded', false)); panneauDe = ''; return true; }
function panneau(n, btn) {
  if (panneauDe === n) return fermerPanneau(); fermerPanneau(); panneauDe = n; const u = t.ui, p = $('panneau'), d = new Date(), pc = x => x.toLocaleTimeString(t.code, { hour: '2-digit', minute: '2-digit', hour12: false }); btn.setAttribute('aria-expanded', true); p.className = 'p-' + n;
  if (n === 'wifi') p.innerHTML = `<h4>${u.wifi}</h4><p class="reseau"><i class="${navigator.onLine ? 'oui' : ''}"><svg viewBox="0 0 22 20" width="20" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 7.5a13 13 0 0 1 18 0M5.5 11.3a8 8 0 0 1 11 0"/><circle cx="11" cy="15.5" r="1" fill="currentColor"/></svg></i>${navigator.onLine ? u.enLigne : u.horsLigne}</p>`;
  if (n === 'bat') p.innerHTML = `<h4>${u.batterie}${bat ? `<b>${Math.round(bat.level * 100)} %</b>` : ''}</h4><p>${bat ? (bat.charging ? u.secteur : u.surBatterie) : u.inconnue}</p>`;
  if (n === 'clock') { const a = d.getFullYear(), m = d.getMonth(), un = (new Date(a, m, 1).getDay() + 6) % 7, nbj = new Date(a, m + 1, 0).getDate(), js = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(t.code, { weekday: 'narrow' })); p.innerHTML = `<div class="grande-heure">${pc(d)}</div><p>${d.toLocaleDateString(t.code, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p><div class="cal">${js.map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(un)}${Array.from({ length: nbj }, (_, i) => `<span${i + 1 === d.getDate() ? ' class="auj"' : ''}>${i + 1}</span>`).join('')}</div>`; }
  if (n === 'centre') {
    const s = root.classList.contains('sombre'); p.innerHTML = `<div class="tuiles"><button data-c="sombre" aria-pressed="${s}"><i>◐</i>${u.sombre}</button><button data-c="plein" aria-pressed="${!!document.fullscreenElement}"><i>⤢</i>${u.plein}</button><button data-c="mission"><i>▦</i>${u.mission}</button><button data-c="visite"><i>▶</i>${u.visite}</button></div><label>${u.luminosite}<input type="range" min="45" max="100" value="${lumiere}"></label><div class="fonds"><span>${u.fond}</span>${u.fonds.map((f, i) => `<button data-f="${i}" aria-label="${f}" aria-pressed="${S.fond() === i}"></button>`).join('')}</div><div class="fonds"><span>${u.langue}</span>${S.langues.map(([l]) => `<button data-l="${l}" class="l" aria-pressed="${l === langue}">${l.toUpperCase()}</button>`).join('')}</div>`;
    p.querySelector('input').oninput = e => regler(+e.target.value);
    p.onclick = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.dataset.f) { S.fond(+b.dataset.f); p.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); } else if (b.dataset.l) { fermerPanneau(); S.langue(b.dataset.l); } else if (b.dataset.c === 'sombre') { S.sombre(); b.setAttribute('aria-pressed', root.classList.contains('sombre')); } else { fermerPanneau(); if (b.dataset.c === 'plein') document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.().catch(() => {}); else if (b.dataset.c === 'mission') mission(true); else S.visite(); } };
  } else p.onclick = null;
  p.classList.add('vu'); const r = btn.getBoundingClientRect(), w = p.offsetWidth; p.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right - w)) + 'px'; p.style.top = r.bottom + 6 + 'px';
}

/* ---- les menus du haut ---- */
let menuOuvert = -1;
const copier = async () => { try { await navigator.clipboard.writeText(MAIL); dire(t.ui.copie); } catch { location.href = 'mailto:' + MAIL; } };
let minDire = 0; export function dire(x) { const a = $('avis'); a.textContent = x; a.classList.add('vu'); clearTimeout(minDire); minDire = setTimeout(() => { a.classList.remove('vu'); setTimeout(() => a.textContent = t.ui.sortir, 600); }, 2200); }
// chaque application a son propre menu, comme sur un Mac
function propre(id) {
  const u = t.ui, o = (nom, faire, x = {}) => ({ nom, faire, ...x }), p = projets.find(x => x.id === id), m = F.get(id)?.menu;
  if (p) return { nom: p.nom, items: () => [o(u.allerEssai, () => F.get(id).corps.querySelector('.essai').scrollIntoView({ behavior: calme ? 'auto' : 'smooth' })), o(u.voirPhotos, () => { ouvrir('photos'); F.get('photos')?.menu?.album(id); }), ...(p.lien ? [null, o(p.lien, () => id === 'medinaty' ? ouvrir('safari') : window.open(p.url, '_blank', 'noopener'))] : [])] };
  if (id === 'projets') return { nom: u.mPresentation, items: () => [[u.parIcones, 'i'], [u.enListe, 'l'], [u.enColonnes, 'c']].map(([n, v]) => o(n, () => m?.vue(v), { coche: m?.vue() === v })).concat(null, o(u.apercu, () => m?.apercu(), { touche: '␣' })) };
  if (id === 'competences') return { nom: 'Shell', items: () => t.term.aide.slice(0, -1).map(([c, d]) => o(`${c.split(', ')[0]}`, () => m?.lance(c.split(', ')[0]))) };
  if (id === 'contact') return { nom: 'Message', items: () => [o(u.nouveau, () => m?.ecrire()), o(u.copier, copier)] };
  if (id === 'parcours') return { nom: u.mPresentation, items: () => [o(u.precedente, () => m?.pas(1), { touche: '←' }), o(u.suivante, () => m?.pas(-1), { touche: '→' }), null, ...t.parcours.etapes.map((e, i) => o(e[1], () => m?.va(i))).reverse()] };
  if (id === 'photos') return { nom: 'Albums', items: () => [o(u.toutes, () => m?.album('')), null, ...projets.map(x => o(x.nom, () => m?.album(x.id)))] };
  if (id === 'safari') return { nom: u.favoris, items: () => [o('Medinaty', () => m?.page('medinaty')), o('GitHub', () => m?.page('github'))] };
  if (id === 'ia') return { nom: 'IA', items: () => [o(t.ia.effacer, () => F.get('ia').corps.querySelector('.efface').click()), o('3', () => F.get('ia').corps.montrer())] };
  return { nom: u.mPresentation, items: () => [o(root.classList.contains('sombre') ? u.clair : u.sombre, () => S.sombre()), null, ...u.fonds.map((n, i) => o(`${u.fond} : ${n}`, () => S.fond(i), { coche: S.fond() === i }))] };
}
const menus = () => { const u = t.ui, o = (nom, faire, x = {}) => ({ nom, faire, ...x }), n = devant ? titre(devant) : 'Finder'; return [
  { nom: '', items: () => [o(trouver('moi').nom, () => ouvrir('moi')), o(u.carte, S.carte), o(u.apropos, () => ouvrir('lisez')), null, o(u.reglagesM, () => ouvrir('reglages')), o(u.centre, () => panneau('centre', $('centre'))), null, o(u.redemarrer, () => session('demarre')), o(u.verrouiller, () => session('verrou'), { touche: '⌃' + cmd + 'Q' }), null, o(u.quitter, S.sortir)] },
  { nom: n, items: () => [o(u.visite, S.visite), o(u.recherche, () => chercher(true), { touche: cmd + 'K' }), null, ...(devant ? [o(u.reduire, () => reduire()), o(u.fermer, () => fermer(), { touche: 'esc' })] : [])] },
  { nom: u.mFichier, items: () => [o(u.fenFinder, () => ouvrir('projets')), o(u.nouveau, () => { ouvrir('contact'); F.get('contact')?.menu?.ecrire(); }), o(u.pdf + ' (CV)', () => window.open(CV, '_blank', 'noopener')), null, o(u.fermerFen, () => fermer(), { non: !devant, touche: 'esc' })] },
  propre(devant),
  { nom: u.mAller, items: () => [...projets.map(p => o(p.nom, () => ouvrir(p.id))), null, ...pages.filter(p => p.id !== 'corbeille').map(p => o(p.nom, () => ouvrir(p.id)))] },
  { nom: u.mFenetre, items: () => [o(u.mission, () => mission(true), { non: !devant, touche: 'F3' }), o('Launchpad', () => lancer(true), { touche: 'F4' }), null, o(u.cote, cote, { non: ouvertes() < 2 }), o(u.reduireTout, () => visibles().forEach(f => reduire(f.id)), { non: !devant }), ...(F.size ? [null, ...[...F.values()].map(f => o(titre(f.id), () => ouvrir(f.id), { coche: f.id === devant }))] : [])] },
  { nom: u.mAide, items: () => [o(u.recherche, () => chercher(true), { touche: cmd + 'K' }), o(u.visite, S.visite), o(trouver('contact').nom, () => ouvrir('contact'))] }
]; };
const cmd = /Mac|iP/.test(navigator.platform) ? '⌘' : 'Ctrl ';
function derouler(btn, items, x, y) {   // sous un bouton, ou à l'endroit du clic droit
  const m = $('menu'), r = btn ? btn.getBoundingClientRect() : new DOMRect(x, y - 2, 0, 0); menuOuvert = btn ? menuOuvert : -1; fermerPanneau(); m.innerHTML = ''; items = items.filter((x, i, a) => x || (i && i < a.length - 1 && a[i - 1]));
  for (const i of items) { if (!i) { m.append(document.createElement('hr')); continue; } const b = document.createElement('button'); b.setAttribute('role', 'menuitem'); b.disabled = !!i.non; b.innerHTML = `<i>${i.coche ? '✓' : ''}</i><span></span><kbd>${i.touche || ''}</kbd>`; b.children[1].textContent = i.nom; b.onclick = () => { fermerMenu(); i.faire(); }; m.append(b); }
  m.classList.add('vu'); const w = m.offsetWidth; m.style.left = Math.max(6, Math.min(innerWidth - w - 6, t.dir === 'rtl' ? r.right - w : r.left)) + 'px'; m.style.top = Math.max(6, Math.min(innerHeight - m.offsetHeight - 6, r.bottom + 4)) + 'px'; document.querySelectorAll('.bar [aria-expanded]').forEach(x => x.setAttribute('aria-expanded', x === btn));
}
export function fermerMenu() { if (!$('menu').classList.contains('vu')) return false; $('menu').classList.remove('vu'); menuOuvert = -1; document.querySelectorAll('.bar [aria-expanded]').forEach(x => x.setAttribute('aria-expanded', false)); return true; }
const ouvrirMenu = b => { menuOuvert = +b.dataset.menu; derouler(b, menus()[menuOuvert].items()); };

/* ---- le clic droit ---- */
function contexte(e) {
  if (mobile() || !S.surMac()) return; const u = t.ui, o = (nom, faire, x = {}) => ({ nom, faire, ...x }), ic = e.target.closest('#apps [data-open],#dock [data-open]'); if (!ic && e.target.closest('.win,#panneau,#spot,#visite,#session,#coup,#launch,.bar')) return;
  e.preventDefault(); const id = ic?.dataset.open, p = projets.find(x => x.id === id), auDock = !!ic?.closest('#dock');
  if (id) derouler(null, [o(u.ouvrir, () => ouvrir(id)), ...(p ? [o(u.apercu, () => coupOeil({ nom: p.nom, src: p.icone, app: p }))] : []), ...(auDock ? [null, o(u.quitterApp, () => fermer(id), { non: !F.has(id) }), o(u.reglagesDock, () => { ouvrir('reglages').menu?.va('dock'); })] : p ? [null, o(u.voirPhotos, () => { ouvrir('photos'); F.get('photos')?.menu?.album(id); }), o(u.afficherF, () => { ouvrir('projets'); F.get('projets')?.menu?.lieu('projets'); })] : [])], e.clientX, e.clientY);
  else derouler(null, [o(u.fenFinder, () => ouvrir('projets')), o(trouver('moi').nom, () => ouvrir('moi')), null, o(u.changerFond, () => { ouvrir('reglages').menu?.va('fond'); }), ...u.fonds.map((x, i) => o(x, () => S.fond(i), { coche: S.fond() === i })), null, o(root.classList.contains('sombre') ? u.clair : u.sombre, () => S.sombre()), o(u.mission, () => mission(true), { non: !devant }), o(u.reglagesM, () => ouvrir('reglages'))], e.clientX, e.clientY);
}

/* ---- Coup d'œil : l'aperçu avec la barre d'espace ---- */
function coupOeil(x) {
  const c = $('coup'); if (!x) { const o = c.classList.contains('vu'); c.classList.remove('vu'); return o; }
  c.setAttribute('aria-label', x.nom); c.innerHTML = `<div class="${x.app ? 'fiche' : ''}"><header><button aria-label="${t.ui.fermer}">×</button><b></b>${x.faire || x.app ? `<button class="ou">${t.ui.ouvrir}</button>` : ''}</header>${x.app ? `<div><img src="${x.src}" alt="" width="120" height="120"><p><strong>${x.app.nom}</strong>${x.app.texte}<small>${x.app.meta}</small></p></div>` : x.texte ? `<div class="texte">${x.texte}</div>` : `<img src="${x.src}" alt="">`}</div>`;
  c.querySelector('b').textContent = x.nom; c.classList.add('vu'); c.onclick = e => { if (e.target === c || e.target.closest('header button:first-child')) coupOeil(); if (e.target.closest('.ou')) { coupOeil(); x.app ? ouvrir(x.app.id) : x.faire(); } }; c.querySelector('button').focus({ preventScroll: true });
}

/* ---- la session : démarrage et écran verrouillé ---- */
let minS = 0; const LAMPE = '<em aria-hidden="true"><svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor"><path d="M7 2h10v3H7zM7 6.5h10l-2 4V21a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V10.500z"/></svg></em><em aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path fill-rule="evenodd" d="M8.500 4h7L17 6.500h3A2 2 0 0 1 22 8.500v9.500a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.500a2 2 0 0 1 2-2h3zM12 8.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm0 2a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z"/></svg></em>';   // les deux boutons du bas de l'écran verrouillé
export function session(quoi) {
  const s = $('session'), tel = mobile(), d = new Date(); clearTimeout(minS); fermerMenu(); fermerPanneau(); chercher(false); lancer(false); mission(false); coupOeil();
  if (!quoi) { if (s.classList.contains('demarre')) return true; const o = s.classList.contains('vu'); s.classList.remove('vu'); return o; }
  if (quoi === 'demarre') fermerTout();
  const verrou = () => { s.className = 'vu verrou'; s.setAttribute('aria-label', tel ? t.ui.glisser : t.ui.cliquer); s.innerHTML = `<span class="jour">${d.toLocaleDateString(t.code, { weekday: 'long', day: 'numeric', month: 'long' })}</span><span class="h">${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span><span class="qui">${tel ? '' : `${rond()}<b>Hama Sidi Jekani</b>`}<small>${tel ? t.ui.glisser : t.ui.cliquer}</small></span>${tel ? `<i></i>${LAMPE}` : ''}`; s.focus({ preventScroll: true }); };
  if (quoi === 'demarre' && !calme) { s.className = 'vu demarre'; s.innerHTML = `<img src="${LOGO}" alt="" width="84" height="84"><i></i>`; minS = setTimeout(verrou, 2900); } else verrou();
}
{ const s = $('session'); let y0 = null, d = 0; s.addEventListener('pointerdown', e => { y0 = e.clientY; d = 0; if (mobile()) s.setPointerCapture(e.pointerId); }); s.addEventListener('pointermove', e => { if (y0 === null || !mobile() || !s.classList.contains('verrou')) return; d = Math.max(0, y0 - e.clientY); s.style.translate = `0 ${-d}px`; }); const fin = () => { y0 = null; s.style.translate = ''; if (d > 60) session(); }; s.addEventListener('pointerup', fin); s.addEventListener('pointercancel', fin); s.addEventListener('click', e => { e.stopPropagation(); session(); }); }

/* ---- la recherche ---- */
const nu = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function index() {
  const L = [], R = t.rep, a = (nom, sous, src, faire, mots = '', poids = 0) => L.push({ nom, sous, src, faire, cle: nu(nom), mots: nu(mots), poids });
  for (const p of projets) a(p.nom, p.meta, p.icone, () => ouvrir(p.id), p.texte + ' ' + p.meta + ' ' + p.points.flat().join(' ') + ' projet project مشروع', 2);
  for (const p of pages) a(p.nom, '', p.icone, () => ouvrir(p.id), { cv: 'cv resume curriculum pdf سيرة', contact: 'contact mail email ecrire write message linkedin github تواصل', ia: 'ia ai intelligence artificielle machine learning reseau neurone neural demo ذكاء', parcours: 'ecole etude formation diplome experience school studies isga epi دراسة', competences: 'terminal outils tools competences skills أدوات', certificats: 'certificat certificate credly شهادة', reglages: 'reglages settings preferences theme langue fond dock اعدادات', moi: 'hama qui profil about me photo نبذة', photos: 'photos captures images screenshots صور', safari: 'web site navigateur browser github' }[p.id] || '', 1);
  for (const [cat, l] of t.outils.slice(0, 3)) for (const o of l.split(', ')) { const ou = projets.filter(p => new RegExp('(^|[^a-z])' + o.replace('.', '\\.') + '([^a-z]|$)', 'i').test(p.meta + ' ' + p.texte)); a(o, ou.length ? `${R.utilise} ${ou.map(p => p.nom).join(', ')}` : `${R.connais} · ${cat}`, (ou[0] || trouver('competences')).icone, () => ouvrir(ou[0]?.id || 'competences'), '', 2.5); }
  for (const [n, s] of t.certs.liste) a(n, s, icones.certificats, () => ouvrir('certificats'), 'certificat', 0);
  for (const [q, n, d] of t.parcours.etapes) a(n, q + ' · ' + d, icones.parcours, () => ouvrir('parcours'), d, 0);
  a(t.ui.carte, '', trouver('moi').icone, S.carte, 'carte visite business card qr linkedin contact بطاقة', 1);
  a(t.ui.visite, '', LOGO, S.visite, 'visite tour guide جولة', 0); return L;
}
let idx = [], res = [], sel = 0;
export function chercher(oui) {
  const s = $('spot'); if (!oui) { const o = s.classList.contains('vu'); s.classList.remove('vu'); if (o) s.querySelector('input').blur(); return o; }
  fermerMenu(); idx = index(); s.classList.add('vu'); const i = s.querySelector('input'); i.value = ''; i.placeholder = t.ui.chercher; i.setAttribute('aria-label', t.ui.recherche); resultats(''); i.focus(); return true;
}
function resultats(q) {
  const m = nu(q).split(/[^\p{L}\p{N}.']+/u).filter(x => x.length > 1 || q.trim().length === 1); sel = 0;
  res = !m.length ? idx.filter(x => projets.some(p => p.nom === x.nom)) : idx.map(x => ({ x, n: m.reduce((s, k) => s + (x.cle.startsWith(k) ? 9 : x.cle.includes(k) ? 5 : (' ' + x.mots).includes(' ' + k) ? 2.5 : k.length > 3 && x.mots.includes(k) ? 1 : 0), 0) })).filter(r => r.n).sort((a, b) => b.n + b.x.poids - a.n - a.x.poids).slice(0, 6).map(r => r.x);
  const l = $('spot').querySelector('.res'); l.innerHTML = res.map((r, i) => `<button role="option" data-r="${i}" tabindex="-1"><img src="${r.src}" alt="" width="40" height="40"><span><b>${r.nom}</b>${r.sous ? `<small>${r.sous}</small>` : ''}</span></button>`).join('') || `<p>${t.ui.rien}</p>`; viser();
}
const viser = () => $('spot').querySelectorAll('.res button').forEach((b, i) => { b.setAttribute('aria-selected', i === sel); if (i === sel) b.scrollIntoView({ block: 'nearest' }); });
const choisir = i => { const r = res[i]; if (r) { chercher(false); if (!S.surMac() && !mobile()) S.entrer(); r.faire(); } };

/* ---- branchements ---- */
export function brancher(s) {
  S = s; const dock = $('dock');
  dock.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !calme) { dx = e.clientX; if (!dockVif) { dockVif = true; requestAnimationFrame(vagueDock); } } });
  dock.addEventListener('pointerleave', () => dx = null);
  $('menus').addEventListener('click', e => { const b = e.target.closest('[data-menu]'); if (b) { e.stopPropagation(); menuOuvert === +b.dataset.menu ? fermerMenu() : ouvrirMenu(b); } });
  $('menus').addEventListener('pointerover', e => { const b = e.target.closest('[data-menu]'); if (b && menuOuvert >= 0 && menuOuvert !== +b.dataset.menu) ouvrirMenu(b); });
  $('langue').onclick = e => { e.stopPropagation(); fermerMenu() || derouler(e.currentTarget, S.langues.map(([l, nom]) => ({ nom, coche: l === langue, faire: () => S.langue(l) }))); };
  for (const n of ['wifi', 'bat', 'centre', 'clock']) $(n).onclick = e => { e.stopPropagation(); fermerMenu(); panneau(mobile() && n !== 'clock' ? 'centre' : n, e.currentTarget); };
  addEventListener('contextmenu', contexte);
  addEventListener('keydown', e => { if (e.key === ' ' && $('coup').classList.contains('vu')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) coupOeil(); } }, true);
  $('launch').querySelector('input').oninput = e => dessinerLaunch(e.target.value); $('launch').addEventListener('click', e => { if (!e.target.closest('input,[data-open]')) lancer(false); });
  addEventListener('keydown', e => { if (e.key === 'F3') { e.preventDefault(); mission(!enMission); } if (e.key === 'F4') { e.preventDefault(); lancer(true); } });
  $('fenetres').addEventListener('click', e => { if (!enMission) return; e.preventDefault(); e.stopPropagation(); const w = e.target.closest('.win'), f = [...F.values()].find(x => x.el === w); mission(false); if (f) avant(f.id); }, true);
  navigator.getBattery?.().then(b => { bat = b; const v = () => { $('bat').querySelector('i').textContent = Math.round(b.level * 100) + ' %'; $('jauge').setAttribute('width', 1 + 14 * b.level); }; v(); b.onlevelchange = v; }).catch(() => {});
  $('loupe').onclick = $('chercheur').onclick = () => chercher(true);
  $('menu').addEventListener('keydown', e => { const b = [...$('menu').querySelectorAll('button:not(:disabled)')], i = b.indexOf(document.activeElement); if (/^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); b[(i + (e.key === 'ArrowDown' ? 1 : b.length - 1)) % b.length].focus(); } });
  const sp = $('spot'), i = sp.querySelector('input'); i.oninput = () => resultats(i.value);
  i.onkeydown = e => { if (/^Arrow(Up|Down)$/.test(e.key) && res.length) { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : res.length - 1)) % res.length; viser(); } if (e.key === 'Enter') choisir(sel); };
  sp.addEventListener('click', e => { const b = e.target.closest('[data-r]'); e.stopPropagation(); if (b) choisir(+b.dataset.r); else if (e.target === sp) chercher(false); });
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); chercher(!$('spot').classList.contains('vu')); }
    if (e.key === 'ArrowDown' && menuOuvert >= 0 && !$('menu').contains(document.activeElement)) { e.preventDefault(); $('menu').querySelector('button')?.focus(); }
    if (e.ctrlKey && e.metaKey && e.key.toLowerCase() === 'q' && S.surMac()) { e.preventDefault(); session('verrou'); }
    if (e.key === 'Escape') session() || coupOeil() || chercher(false) || fermerPanneau() || fermerMenu() || mission(false) || lancer(false) || (devant ? fermer() : S.surMac() && S.sortir());
  });
  document.addEventListener('click', e => {
    if (e.detail > 1 && e.target.closest('.corps') && performance.now() - neLe < 450) { e.preventDefault(); return; }   // le deuxième clic d'un double-clic ne touche pas la fenêtre qui vient de s'ouvrir
    const o = e.target.closest('[data-open]'); if (!$('menu').contains(e.target)) fermerMenu(); if (!$('panneau').contains(e.target)) fermerPanneau(); if (e.target.closest('[data-lance]')) return lancer(!$('launch').classList.contains('vu'));
    if (o) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); lancer(false); ouvrir(o.dataset.open); }
    else if (devant && !S.surMac() && !e.target.closest('.win,#visite,#spot,#menu') && e.target.isConnected && performance.now() - neLe > 80) fermer();
  });
  addEventListener('hashchange', () => { const id = cible(); if (id === devant) return; if (!existe(id)) { if (!location.hash && devant) fermer(); return; } const f = F.get(id); if (f && !f.mini && !f.part) { const d = devant; avant(id, false); fermer(d); } else ouvrir(id, false); });
  addEventListener('resize', () => { for (const f of F.values()) if (!mobile() && !f.mini) { const r = lire(f); f.el.style.width = Math.min(r.width, innerWidth - 10) + 'px'; f.el.style.height = Math.min(r.height, innerHeight - BARRE - 10) + 'px'; f.el.style.left = Math.max(0, Math.min(r.left, innerWidth - 140)) + 'px'; f.el.style.top = Math.max(0, Math.min(r.top, innerHeight - 90)) + 'px'; } etat(); });
}
export function traduireFenetres() { for (const f of F.values()) if (!f.part) { const y = f.corps.scrollTop; remplir(f); f.corps.scrollTop = y; f.corps.querySelectorAll('.entre').forEach(e => e.classList.add('vu')); } etat(); }
export const corpsDe = id => F.get(id)?.corps;
