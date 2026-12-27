import { t, langue, choisirLangue, trouver } from './data.js';
import { T as TEXTES } from './textes.js';
import { creerFond } from './fond.js';
import * as os from './os.js';
import { signer } from './signature.js';
import { montrer as montrerCarte, ouverte as carteOuverte } from './carte.js';

const $ = i => document.getElementById(i), root = document.documentElement, { calme } = os;
const lire = k => { try { return localStorage.getItem(k) } catch { return null } };
const garder = (k, v) => { try { localStorage.setItem(k, v) } catch {} };
const adr = new URLSearchParams(location.search);
const FIN = .92;                       // moment où l'écran remplit la page
const { iph } = os;
let simple = !iph && (lire('mode') ?? (calme ? 'simple' : '3d')) === 'simple', sans3d = false;
let scene = null, lisse = 0, dedans = false;

/* ---- langue, apparence, fond ---- */
let noFond = +(lire('fond') ?? 0) % 3;
const sortirT = () => os.auTel() ? t.ui.sortirTel : t.ui.sortir, defileT = () => os.auTel() ? t.ui.defileTel : t.ui.defile;
function ecrireLangue(l) {
  choisirLangue(l); root.lang = langue; root.dir = t.dir;
  if (langue === 'ar' && !$('police-ar')) document.head.append(Object.assign(document.createElement('link'), { id: 'police-ar', rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap', onload: () => document.fonts.ready.then(() => scene?.ecran()) }));
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = t.ui[e.dataset.t]); $('avis').textContent = sortirT(); $('hint').textContent = scene ? defileT() : t.ui.charge;
  document.querySelectorAll('.langues button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === langue)); $('mode').textContent = simple ? t.ui.trois : t.ui.simple;
  os.dessinerBureau(); os.traduireFenetres(); if (visite) dire(); scene?.ecran();
}
const changerLangue = l => { garder('langue', l); ecrireLangue(l); };
const sombre = b => { const s = root.classList.toggle('sombre', b); garder('sombre', s ? 1 : 0); scene?.ecran(); };
root.classList.toggle('sombre', lire('sombre') === '1');
const fond = $('wall'), vague = creerFond(fond, Math.min(innerWidth, innerHeight) < 600, os.auTel()); let tFond = 0;
const changerFond = i => { if (i !== undefined) { noFond = i; garder('fond', i); vague(tFond, sx, sy, noFond); } return noFond; };
const toile = () => os.auTel() ? [1024, 2219] : [2048, 1280], echelle = (w = innerWidth, h = innerHeight) => { const [a, b] = toile(); return Math.min(a / w, b / h); };
function caler() { const k = simple ? echelle($('desk').offsetWidth, $('desk').offsetHeight) : echelle(), [a, b] = toile(); fond.style.width = a / k + 'px'; fond.style.height = b / k + 'px'; }

/* ---- la visite guidée : cinq étapes, une trentaine de secondes ---- */
let visite = null; const PAS = 6400;
const dire = () => { const v = $('visite'); v.querySelector('p').textContent = t.visite[visite.i][1]; const b = v.querySelectorAll('button'); b[0].textContent = visite.pause ? t.ui.vReprendre : t.ui.vPause; b[1].textContent = t.ui.vSuivant; b[2].textContent = t.ui.vStop; b[1].hidden = visite.i === t.visite.length - 1; };
function etape(i) {
  if (!visite) return; if (i >= t.visite.length) return finVisite(); const avant = t.visite[visite.i]?.[0]; Object.assign(visite, { i, reste: PAS, geste: false }); dire(); const id = t.visite[i][0];
  if (i && avant && !os.mobile()) os.fermer(avant); os.ouvrir(id, false);
  $('visite').querySelectorAll('.pts i').forEach((p, k) => { p.style.setProperty('--f', k < i ? 1 : 0); });
}
function commencer() {
  if (visite) finVisite(); os.fermerTout(); const dejala = surMac(); visite = { i: 0, pause: calme, attente: dejala ? 0 : simple ? 700 : 2500, reste: PAS }; if (!dejala) entrer();
  const v = $('visite'); v.querySelector('.pts').innerHTML = t.visite.map(() => '<i></i>').join(''); v.classList.add('vu'); dire(); root.classList.add('en-visite');
}
function finVisite() { visite = null; $('visite').classList.remove('vu'); root.classList.remove('en-visite'); }
function avancerVisite(ms) {
  if (!visite) return; if (visite.attente !== null) { if ((visite.attente -= ms) <= 0 || (surMac() && visite.attente < 1500)) { visite.attente = null; etape(0); } return; }
  if (visite.pause) return; visite.reste -= ms; $('visite').querySelectorAll('.pts i')[visite.i]?.style.setProperty('--f', 1 - Math.max(0, visite.reste) / PAS);
  const c = os.corpsDe(t.visite[visite.i][0]);
  if (!visite.geste && visite.reste < PAS - 1900 && c) { visite.geste = true; if (t.visite[visite.i][0] === 'medinaty') { c.querySelector('.essai').scrollIntoView({ block: 'start', behavior: calme ? 'auto' : 'smooth' }); setTimeout(() => c.querySelector('.jeu')?.montrer?.(), 700); } else c.montrer?.(); }
  if (visite.reste <= 0) etape(visite.i + 1);
}
{ const [a, b, c] = $('visite').querySelectorAll('button'); a.onclick = () => { visite.pause = !visite.pause; dire(); }; b.onclick = () => etape(visite.i + 1); c.onclick = finVisite; }
$('fenetres').addEventListener('pointerdown', () => { if (visite && !visite.pause) { visite.pause = true; dire(); } });   // on touche une fenêtre : la visite attend

/* ---- la souris et les boutons ---- */
let mx = .5, my = .5, sx = .5, sy = .5, colle = null;
const lache = () => { if (colle) { colle.style.translate = ''; colle = null; } };
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || calme) return; mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight;
  const b = e.target.closest?.('.hero nav>*,.btn,.next button,#mode'); if (b !== colle) lache();
  if (b) { const r = b.getBoundingClientRect(), x = e.clientX - r.x, y = e.clientY - r.y; b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px'); b.style.translate = `${(x / r.width - .5) * 10}px ${(y / r.height - .5) * 8}px`; colle = b; }
});
document.addEventListener('pointerdown', e => {   // l'onde du clic
  const b = e.target.closest('.hero nav>*,.btn,.next button,#mode,.big,.gros'); if (!b || calme) return;
  const r = b.getBoundingClientRect(), o = document.createElement('span'); o.className = 'onde'; o.style.cssText = `left:${e.clientX - r.x}px;top:${e.clientY - r.y}px;--r:${r.width * 2.2}px`; b.append(o); setTimeout(() => o.remove(), 650);
});

/* ---- le défilement ---- */
const course = () => $('stage').offsetHeight - innerHeight;
let vol = 0, enVol = false, pose = true, bouge = 0, sens = 1, yAv = 0;
let sort = 0; const arreter = () => { if (performance.now() < sort) return; cancelAnimationFrame(vol); enVol = false; };   // la sortie du Mac va jusqu'au bout
function allerA(y, ms) {
  arreter(); enVol = true; const y0 = scrollY, t0 = performance.now();
  const pas = n => { const k = Math.max(0, Math.min(1, (n - t0) / ms)), e = k * k * k * (k * (6 * k - 15) + 10); scrollTo(0, y0 + (y - y0) * e); if (k < 1) vol = requestAnimationFrame(pas); else enVol = false; };
  vol = requestAnimationFrame(pas);
}
for (const ev of ['wheel', 'touchstart', 'keydown']) addEventListener(ev, e => { if (ev !== 'keydown' || /^(Arrow|Page|Home|End| )/.test(e.key)) arreter(); }, { passive: true, capture: true });
addEventListener('touchstart', () => pose = false, { passive: true }); for (const ev of ['touchend', 'touchcancel']) addEventListener(ev, () => { pose = true; bouge = performance.now(); });
addEventListener('scroll', () => { bouge = performance.now(); if (scrollY !== yAv) sens = scrollY > yAv ? 1 : -1; yAv = scrollY; }, { passive: true });
// dans le Mac, la page est immobile : il faut continuer à remonter pour en sortir
let effort = 0, dernierE = 0, doigtY = null; const SEUIL = 900;
function tirer(d) { const n = performance.now(); if (n - dernierE > 650) effort = 0; dernierE = n; effort = Math.max(0, effort + d); const a = $('avis'); a.style.setProperty('--e', Math.min(1, effort / SEUIL)); if (effort > 160) { a.textContent = sortirT(); a.classList.add('vu'); clearTimeout(tirer.m); tirer.m = setTimeout(() => { a.classList.remove('vu'); effort = 0; a.style.setProperty('--e', 0); }, 1100); } if (effort >= SEUIL) { effort = 0; a.classList.remove('vu'); a.style.setProperty('--e', 0); allerA(course() * .7, 1100); sort = performance.now() + 1150; } }
const horsApp = e => !e.target.closest?.('.win,#launch,#spot,#menu,#panneau,#visite,#session,#coup');
addEventListener('wheel', e => { if (performance.now() < sort) return e.preventDefault(); if (telOuvert || carteOuverte()) return e.preventDefault(); if (!dedans || simple || iph || enVol || e.ctrlKey) return; if (horsApp(e)) { e.preventDefault(); if (Math.abs(e.deltaY) > 1) tirer(-e.deltaY * (e.deltaMode ? 30 : 1)); } }, { passive: false });
addEventListener('touchstart', e => { doigtY = dedans && !simple && !iph && horsApp(e) ? e.touches[0].clientY : null; }, { passive: true });
addEventListener('touchmove', e => { if (performance.now() < sort) { if (e.cancelable) e.preventDefault(); return; } if (doigtY === null) return; if (e.cancelable) e.preventDefault(); const y = e.touches[0].clientY; tirer((y - doigtY) * 4); doigtY = y; }, { passive: false });
addEventListener('keydown', e => { if (dedans && !simple && /^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) && !e.target.closest('input,textarea,button,a,.corps')) e.preventDefault(); });
const surMac = () => simple ? $('desk').getBoundingClientRect().top < innerHeight * .4 : dedans;
const entrer = () => simple ? $('desk').scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }) : allerA(course(), 2400);
const sortir = () => { os.fermerMenu(); if (simple) { os.fermerTout(); scrollTo({ top: 0, behavior: calme ? 'auto' : 'smooth' }); } else allerA(0, 2000); };

/* ---- l'iPhone de la scène : on s'approche, et le vrai téléphone prend le relais ---- */
let telOuvert = false, telPret = null;
function ouvrirTel() {
  if (telOuvert || !scene || simple || dedans) return; telOuvert = true; arreter(); root.classList.add('sur-tel'); const b = $('tel'), f = b.querySelector('iframe');
  telPret ||= new Promise(ok => { const m = e => { if (e.source === f.contentWindow && e.data === 'iphone-pret') { removeEventListener('message', m); ok(true); } }; addEventListener('message', m); setTimeout(ok, 8000); f.src = 'index.html?iphone=1'; });
  calerTel(); b.hidden = false; scene.telephone(true, () => telPret.then(la => { if (!la) { telPret = null; return fermerTel(); } if (telOuvert) { b.classList.add('vu'); f.contentWindow.focus(); } }));
}
// l'application ouverte dans l'iPhone peut continuer sur le Mac
let suiteTel = '', suiteMac = ''; $('suivre').onclick = () => { suiteMac = suiteTel; premiere = false; fermerTel(); setTimeout(entrer, 700); };
addEventListener('message', e => { if (e.data?.suite !== undefined && e.source === $('tel').querySelector('iframe').contentWindow) { suiteTel = trouver(e.data.suite)?.id || ''; $('suivre').hidden = !suiteTel; } });
function fermerTel() { if (!telOuvert) return; const b = $('tel'); b.classList.remove('vu'); setTimeout(() => { b.querySelector('iframe').contentWindow.postMessage('verrou', '*'); scene.telephone(false, () => { b.hidden = true; }); root.classList.remove('sur-tel'); telOuvert = false; }, 220); }
function calerTel() { const h = innerHeight * .84, d = $('tel').firstElementChild; d.style.height = h + 'px'; d.style.width = h * .73 / 1.582 + 'px'; d.style.setProperty('--z', h / 845); }
$('tel').addEventListener('click', e => { if (!e.target.closest('div>div')) fermerTel(); }); $('versTel').onclick = () => os.auTel() || simple || !scene ? entrer() : ouvrirTel();
addEventListener('keydown', e => { if (telOuvert) { if (e.key === 'Escape') { e.stopImmediatePropagation(); fermerTel(); } else if (/^(Arrow|Page|Home|End| )/.test(e.key) && e.target.id !== 'poser') e.preventDefault(); } }, true);
addEventListener('message', e => { if (e.data === 'iphone-sortir') fermerTel(); if (iph && e.data === 'verrou' && e.source === parent) { os.fermerTout(); os.session('verrou'); } });
// un réglage changé dans l'iPhone vaut aussi pour la page, et inversement
addEventListener('storage', e => { if (e.key === 'langue' && e.newValue) ecrireLangue(e.newValue); if (e.key === 'sombre') { root.classList.toggle('sombre', e.newValue === '1'); scene?.ecran(); } if (e.key === 'fond') { noFond = +e.newValue; vague(tFond, sx, sy, noFond); scene?.ecran(); } });

const fenetre = (x, a, b, f = .05) => Math.max(0, Math.min(1, (x - a) / f, (b - x) / f));
function montrer(el, o) { el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden'; el.style.transform = `translateY(${(1 - o) * 26}px) scale(${.96 + o * .04})`; }
let avisVu = false, premiere = true;
function peindre(p) {
  if (simple) return;
  montrer($('hero'), fenetre(p, -1, .12)); montrer($('cap1'), fenetre(p, .15, .36)); montrer($('cap2'), fenetre(p, .39, .62));
  const d = Math.max(0, Math.min(1, (p - FIN) / .025)), la = d === 1, desk = $('desk');
  if (dedans && !la) { dedans = false; os.eloigner(true); scene?.ecran(); }   // on ressort : l'écran 3D reprend exactement la même image
  if (la && !dedans) {
    dedans = true; os.eloigner(false); if (!avisVu) { avisVu = true; $('avis').textContent = sortirT(); $('avis').classList.add('vu'); setTimeout(() => $('avis').classList.remove('vu'), 3600); }
    if (suiteMac) { const id = suiteMac; suiteMac = ''; setTimeout(() => os.ouvrir(id, false), 350); }
    if (premiere && !os.mobile() && !visite && !os.ouvertes()) setTimeout(() => { if (dedans && !visite && !os.ouvertes()) os.ouvrir('projets', false); }, 420); premiere = false;
  }
  desk.style.setProperty('--d', d); desk.classList.toggle('on', d > 0); desk.classList.toggle('la', la); root.classList.toggle('voyage', p > .1);
}
let prec = 0, vit = 0;
function boucle(n) {
  requestAnimationFrame(boucle); const brut = n - prec, dt = Math.min(.05, brut / 1000 || .016); prec = n; if (brut < 500) avancerVisite(brut);
  const visible = simple ? $('desk').getBoundingClientRect().top < innerHeight : dedans;
  if (visible && !calme && !root.classList.contains('plein')) { tFond += dt; sx += (mx - sx) * .06; sy += (my - sy) * .06; vague(tFond, sx, sy, noFond); }
  if (simple || !scene) return;
  // un ressort sans rebond : la caméra accélère et ralentit en douceur, même avec une souris à crans
  const but = scrollY / course(), av = lisse, w = enVol ? 40 : pose ? 17 : 30; for (let i = 0; i < 3; i++) { const k = dt / 3; vit += ((but - lisse) * w * w - 2 * w * vit) * k; lisse += vit * k; } if (Math.abs(but - lisse) < .0003 && Math.abs(vit) < .002) { lisse = but; vit = 0; }
  // arrêté devant l'écran, à moitié entré : la caméra finit le mouvement toute seule
  if (!enVol && pose && n - bouge > 240 && but > .83 && but < .995 && !os.ouvertes()) sens > 0 ? allerA(course(), 700) : allerA(course() * .7, 900);
  if (av !== lisse || !boucle.fait) { peindre(lisse); boucle.fait = true; } if (lisse < FIN + .025) scene.dessiner(Math.max(0, Math.min(1, lisse / FIN)), n / 1000);
}

/* ---- 3D ou version simple ---- */
function appliquer() {
  root.classList.toggle('simple', simple); $('mode').textContent = simple ? t.ui.trois : t.ui.simple; $('mode').hidden = sans3d;
  for (const i of ['hero', 'cap1', 'cap2', 'desk']) $(i).removeAttribute('style'); dedans = false; root.classList.remove('voyage'); caler();
  if (!simple) { peindre(lisse); if (!scene) charger(); }
}
async function charger() {
  try {
    await document.fonts.ready;
    const [T, m] = await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'), import('./scene.js')]);
    const o = id => () => os.ouvrir(id);
    scene = await m.creer(T, $('scene'), { fond, echelle: () => echelle(), auTel: os.auTel, ouvert: calme || lisse > .05, surClic: { ordi: entrer, telephone: () => os.auTel() ? entrer() : ouvrirTel(), serveur: o('competences'), reseau: o('ia'), cadres: o('certificats'), portrait: o('moi'), carte: e => montrerCarte(e), lampe: () => scene.jourNuit(), moniteur: entrer } });
    $('scene').classList.add('on'); $('hint').textContent = defileT(); $('hint').classList.add('pret');
  } catch (e) { console.warn('3D indisponible', e); simple = sans3d = true; appliquer(); }
}

$('mode').onclick = () => { simple = !simple; garder('mode', simple ? 'simple' : '3d'); os.fermerTout(); scrollTo(0, 0); lisse = vit = 0; appliquer(); };
$('hero').addEventListener('click', e => { if (e.target.closest('[data-go]')) entrer(); });
if (!iph) { const s = $('signature'), ecris = attente => signer(s, { attente, fixe: calme }); ecris(500); s.onclick = () => ecris(0); }
document.querySelector('.langues').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) changerLangue(b.dataset.l); });
addEventListener('resize', () => { caler(); calerTel(); if (!simple) scene?.taille(); });
os.brancher({ surMac, entrer, sortir, langue: changerLangue, langues: Object.entries(TEXTES).map(([l, x]) => [l, x.nomLangue]), visite: commencer, carte: () => montrerCarte(), fond: changerFond, sombre });
setInterval(os.heure, 15000); setInterval(() => { if (!dedans && !simple) scene?.ecran(); }, 30000);

history.scrollRestoration = 'manual';
ecrireLangue(adr.get('lang') || lire('langue') || 'fr'); vague(0, .5, .5, noFond);
const depart = !iph && trouver(os.cible())?.id;
if (depart) premiere = false; if (depart && !simple) { scrollTo(0, course()); lisse = 1; }
if (iph) { root.classList.add('iph'); dedans = true; premiere = false; $('desk').classList.add('on', 'la'); $('desk').style.setProperty('--d', 1); caler(); os.session('verrou'); addEventListener('keydown', e => { if (e.key === 'Escape' && !os.premier()) parent.postMessage('iphone-sortir', '*'); }, true); parent.postMessage('iphone-pret', '*'); }
else appliquer(); requestAnimationFrame(boucle);
if (depart) { if (simple) $('desk').scrollIntoView(); os.ouvrir(depart, false); }
