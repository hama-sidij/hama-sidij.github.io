// La page : les textes, le défilement qui guide la caméra, et les fiches des applications.
import { t, projets, choisirLangue, langue, trouver, CV, GH, LI, MAIL, CREDLY, CERTS, PHOTO, haute } from '../bureau/data.js';
import { essais, ia } from '../bureau/essais.js';
import { langues } from './langues.js';
import { APPS, ACCUEILS } from './apps.js';
import { montrer as montrerCarte } from '../bureau/carte.js';
const $ = s => document.querySelector(s), H = document.documentElement, calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const N = { fr: { projets: 'Projets', plus: 'Découvrir l’application', outils: 'Mes outils', cv: 'Mon CV sur une page', essayer: 'Essayer l’application', entrer: 'Entrer dans l’application', credit: 'Modèles 3D', modif: 'modifiés', ecrire: 'Envoyer un e-mail', histoire: 'Voir l’histoire en 3D' }, en: { projets: 'Projects', plus: 'Discover the app', outils: 'My tools', cv: 'My CV on one page', essayer: 'Try the app', entrer: 'Enter the app', credit: '3D models', modif: 'modified', ecrire: 'Send an email', histoire: 'See the story in 3D' }, ar: { projets: 'المشاريع', plus: 'اكتشف التطبيق', outils: 'أدواتي', cv: 'سيرتي الذاتية في صفحة واحدة', essayer: 'جرّب التطبيق', entrer: 'ادخل إلى التطبيق', credit: 'النماذج ثلاثية الأبعاد', modif: 'معدّلة', ecrire: 'أرسل بريدا إلكترونيا', histoire: 'شاهد القصة ثلاثية الأبعاد' } };
const appli = id => APPS.find(a => a.id === id), affichees = () => APPS.map(a => trouver(a.id));
const lienHistoire = p => appli(p.id)?.histoire ? `<a class="btn clair" data-histoire="${p.id}" href="${p.id}.html">${N[langue].histoire}</a>` : '';
const liens = p => lienHistoire(p) + (p.url && p.lien && p.url !== p.id + '.html' ? `<a class="btn clair" href="${p.url}" target="_blank" rel="noopener">${p.lien}</a>` : '');
// la démonstration ; sans démonstration, la première image de l'application
const jouer = (id, j) => essais[id] ? essais[id](j, t.essai) : (j.innerHTML = `<img src="bureau/img/${trouver(id).vues[0][0]}.webp" alt="" style="max-width:100%">`, () => {});
const mention = id => essais[id] ? `<p class="mention">${t.ui.demo}</p>` : '';
const accueil = id => ACCUEILS(id, langue);
const marquer = langues($('.langues'), l => { const ou = reperes.length ? scrollY / document.body.scrollHeight : 0; choisirLangue(l); try { localStorage.langue = langue; } catch {} ecrire(); scene?.langue(t.ui.carteR, t.dir === 'rtl' ? -1 : 1, langue); scrollTo({ top: ou * document.body.scrollHeight, behavior: 'instant' }); });
let scene = null, arret = null, arretIa = null;

function ecrire() {
  const n = N[langue], u = t.ui; H.lang = langue; H.dir = t.dir;
  $('#nav').innerHTML = `<a href="#projets">${n.projets}</a><a href="#parcours">${t.apps.parcours}</a><a href="#cv">CV</a><a href="#contact">${u.contact}</a>`;
  marquer(langue);
  $('main').innerHTML = `
  <section class="etape hero" id="accueil"><div class="colle"><div class="mot"><h1>Hama Sidi <br>Jekani</h1><p>${u.role}</p><p class="actes"><a class="btn" href="#projets">${u.voir}</a><a class="btn clair" href="${CV}" target="_blank" rel="noopener">${u.cv}</a></p></div><img class="fixe" src="vitrine/portrait-fixe.webp" width="1140" height="1008" alt="" loading="lazy"></div></section>
  ${affichees().map((p, i) => `<section class="etape ${i % 2 ? 'autre' : ''}" id="${p.id}" ${i ? '' : 'data-ancre="projets"'}><div class="colle"><div class="mot"><h2>${p.nom}</h2><p>${p.texte}</p><p class="meta">${p.meta}</p><p class="actes"><button class="btn" data-app="${p.id}" style="--b:${p.c}">${essais[p.id] ? n.essayer : n.plus}</button>${lienHistoire(p)}</p></div><img class="fixe ${p.large ? 'large' : ''}" src="${accueil(p.id)}" alt="" loading="lazy"></div></section>`).join('')}
  <section class="etape parcours" data-ancre="parcours" id="chemin"><div class="colle"><div class="mot"><h2>${t.parcours.titre}</h2><p>${t.parcours.intro}</p></div></div></section>
  ${[...t.parcours.etapes].reverse().map(([d, a, b], i) => `<section class="etape parcours ${i % 2 ? 'autre' : ''}" id="etape${i}"><div class="colle"><div class="mot"><p class="date">${d}</p><h2>${a}</h2><p>${b}</p></div></div></section>`).join('')}
  <div class="libre" id="suite">
    <section id="parcours" class="l parc"><div class="qui"><img src="${PHOTO}" width="400" height="400" alt="Hama Sidi Jekani"><h2>${t.parcours.titre}</h2><p>${t.parcours.intro}</p></div><ol>${t.parcours.etapes.map(([d, a, b]) => `<li><span>${d}</span><h3>${a}</h3><p>${b}</p></li>`).join('')}</ol></section>
    <section class="l outils"><h2>${n.outils}</h2><dl>${t.outils.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section id="ia" class="violet"><div class="l ia"><div class="ardoise"><canvas width="280" height="280" aria-label="${t.ia.titre}"></canvas><button class="btn efface">${t.ia.effacer}</button></div><div class="avis-ia"><h2>${t.ia.titre}</h2><p>${t.ia.texte}</p><p class="dit" aria-live="polite">${t.ia.attend}</p><div class="barres" dir="ltr">${Array.from({ length: 10 }, (_, i) => `<div><i></i><b>${i}</b></div>`).join('')}</div><canvas class="vu12" width="12" height="12" aria-hidden="true"></canvas><p class="mention"></p></div></div></section>
    <section id="certificats" class="l"><h2>${t.certs.titre}</h2><div class="certs">${t.certs.liste.map(([a, b], i) => `<figure><img src="bureau/img/${CERTS[i]}.webp" width="1280" height="${i ? 867 : 989}" alt="${a}" loading="lazy"><figcaption><b>${a}</b>${b}${i ? '' : `<a href="${CREDLY}" target="_blank" rel="noopener">${u.verifier}</a>`}</figcaption></figure>`).join('')}</div></section>
    <section id="cv" class="l feuille"><div><h2>${n.cv}</h2><p>${t.ui.cap2t}</p><a class="btn" href="${CV}" target="_blank" rel="noopener">${u.pdf}</a></div><a class="papier" href="${CV}" target="_blank" rel="noopener" aria-label="${u.pdf}"><img src="bureau/img/cv.webp" width="1272" height="1800" alt="" loading="lazy"></a></section>
    <p class="l credit">${N[langue].credit} : <a href="https://sketchfab.com/3d-models/iphone-17-pro-max-87fc1df741384124a8ce0226d2b2058d" target="_blank" rel="noopener">iPhone 17 Pro Max, MajdyModels</a>, <a href="https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4" target="_blank" rel="noopener">MacBook Pro M3, jackbaeten</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, ${N[langue].modif})</p>
  </div>
  <section class="etape fin" id="contact"><div class="colle"><div class="mot"><h2>${t.contact.titre}</h2><p>${t.contact.texte}</p><p class="actes"><a class="btn" href="mailto:${MAIL}">${n.ecrire}</a><button class="btn clair" data-carte>${u.carte}</button></p><p class="liens"><a href="mailto:${MAIL}" dir="ltr">${MAIL}</a><a href="${LI}" target="_blank" rel="noopener">LinkedIn</a><a href="${GH}" target="_blank" rel="noopener">GitHub</a></p></div></div></section>`;
  $('#suite').insertAdjacentHTML('afterbegin', `<section class="l moi3d"><img src="${PHOTO}" width="400" height="400" alt="Hama Sidi Jekani"><p>${u.role}</p></section>`);
  arretIa?.(); arretIa = ia($('main .ia'), t.ia); observer(); mesurer();
}

/* ---- le défilement ---- */
let reperes = [], iLibre = 0;
const mesurer = () => { const v = $('#vue').clientHeight, y = e => e.getBoundingClientRect().top + scrollY; reperes = [...document.querySelectorAll('.etape,#suite')].map(e => [y(e), Math.max(y(e), y(e) + e.offsetHeight - v)]); iLibre = [...document.querySelectorAll('.etape,#suite')].findIndex(e => e.id === 'suite'); scene?.places([...document.querySelectorAll('.etape,#suite')].map(e => { const m = e.querySelector('.colle>.mot'); return m ? m.offsetTop + m.offsetHeight : 0; })); suivre(); };
function suivre() {
  const y = scrollY, simple = H.classList.contains('simple'); let p = reperes.length - 1; for (let i = 0; i < reperes.length; i++) { const [a, b] = reperes[i]; if (y < a) { const d = i ? reperes[i - 1][1] : 0; p = i - 1 + (y - d) / Math.max(1, a - d); break; } if (y <= b) { p = i; break; } }
  scene?.aller(Math.max(0, p)); if (y > 8) scene?.passer(); if (!simple) [...document.querySelectorAll('.etape,#suite')].forEach((e, i) => { const m = e.id !== 'suite' && e.querySelector('.mot'); if (!m) return; const o = Math.max(0, 1 - Math.abs(p - i) * 2.6); m.style.opacity = o; m.style.transform = `translateY(${((i - p) * 60).toFixed(1)}px)`; m.inert = o < .3; });
  const s = reperes[iLibre]; H.classList.toggle('defile', simple ? y > 30 : y > s[0] - 40 && y < s[1] + innerHeight - 60);
}
let vu; const observer = () => { vu?.disconnect(); vu = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); vu.unobserve(e.target); } }), { threshold: .12 }); if (!calme) document.querySelectorAll('.libre h2,.libre li,.libre dl>div,.libre figure,.papier,.qui img').forEach(e => { e.classList.add('entre'); vu.observe(e); }); };
const aller = (id, doux = true) => { const e = (H.classList.contains('simple') && id === 'parcours' ? null : document.querySelector(`[data-ancre="${id}"]`)) || document.getElementById(id); if (!e) return false; const v = innerHeight, etape = e.classList.contains('etape') && !H.classList.contains('simple'); scrollTo({ top: e.getBoundingClientRect().top + scrollY + (etape && id !== 'accueil' ? Math.max(0, e.offsetHeight - v) / 2 : -64), behavior: doux && !calme ? 'smooth' : 'instant' }); return true; };

/* ---- la fiche d'une application ---- */
const F = $('#fiche');
const details = (p, u) => `<section><h3>${p.id === 'medinaty' ? u.marche : u.fait}</h3><div class="points">${p.points.map(([a, b]) => `<div><h4>${a}</h4><p>${b}</p></div>`).join('')}</div></section><section><h3>${u.images}</h3><div class="vues" tabindex="0">${p.vues.map(([v, l]) => `<figure class="${haute(v) ? 'tel' : ''}"><img src="bureau/img/${v}.webp" alt="${l}" loading="lazy"><figcaption>${l}</figcaption></figure>`).join('')}</div><p class="mention">${p.note}</p><p class="actes">${liens(p)}</p></section>`;
const croix = u => `<button class="x" aria-label="${u.fermer}"><svg viewBox="0 0 20 20" width="20" height="20"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>`;
let dedans = null;
// où placer l'écran de l'appareil : à côté des explications, ou sur tout le téléphone du visiteur
function cadre(id) {
  const W = innerWidth, V = $('#vue').clientHeight, h = innerHeight, large = appli(id).type === 'ordi', g = scene.format(id);
  if (W / h < .85 || h < 560) { if (large) { const l = Math.max(W, h / g) * 1.02; return { plein: true, x: (W - l) / 2, y: (h - l * g) / 2, l, h: l * g }; } const l = W * 1.02; return { plein: true, x: -W * .01, y: -4, l, h: l * g }; }
  const H1 = large ? Math.min(W * .56, 940) * g : Math.min(h * .9, 860), l = H1 / g, x = large ? W * .035 : Math.max(W * .05, W * .27 - l / 2); return { x: t.dir === 'rtl' ? W - x - l : x, y: (h - H1) / 2, l, h: H1 };
}
// la page d'accueil de l'application, avec son vrai bouton : on appuie, et la démonstration commence
const seuil = v => { const b = F.querySelector('.seuil'); if (!b) return; const { tap: [x, y, bas] = [.5, .9, 1], type } = appli(dedans), [l, h] = type === 'ordi' ? [1490, 964] : [720, 1565], i = b.querySelector('img'), a = b.querySelector('i'); let s = Math.max(v.l / l, v.h / h); if (type !== 'ordi' && v.h / (h * s) < .65) s = v.h / h; const L = l * s, G = h * s, ox = L > v.l ? Math.min(0, Math.max(v.l - L, v.l / 2 - L * x)) : (v.l - L) / 2, oy = (v.h - G) * bas; Object.assign(i.style, { width: L + 'px', height: G + 'px', left: ox + 'px', top: oy + 'px' }); Object.assign(a.style, { left: ox + L * x + 'px', top: oy + G * y + 'px' }); };
const caler = r => { const e = F.querySelector('.ecr'), c = F.querySelector('.cote'), v = r.plein ? { x: 0, y: 0, l: innerWidth, h: innerHeight } : r; Object.assign(e.style, { left: v.x + 'px', top: v.y + 'px', width: v.l + 'px', height: v.h + 'px' }); seuil(v); F.classList.toggle('plein', !!r.plein); if (c) { const m = innerWidth * .045, d = t.dir === 'rtl'; Object.assign(c.style, d ? { left: m + 'px', right: innerWidth - r.x + m + 'px' } : { left: r.x + r.l + m + 'px', right: m + 'px' }); } };
async function entrer(id) {
  const p = trouver(id), u = t.ui, r = cadre(id); if (dedans) return; dedans = id; H.classList.add('bloque', 'dedans'); F.className = 'dans ' + (appli(id).type === 'ordi' ? 'large' : 'tele'); F.style.setProperty('--c', p.c); F.setAttribute('aria-label', p.nom);
  F.innerHTML = `<div class="ecr"><div class="tetef"><img src="${p.icone}" width="256" height="256" alt=""><h2>${p.nom}</h2></div><div class="corps"><section class="essai"><div class="jeu"></div>${mention(id)}</section>${r.plein ? details(p, u) : ''}</div><button class="seuil" aria-label="${N[langue].entrer}"><img src="${accueil(id)}" alt=""><i></i></button>${r.plein ? croix(u) : ''}</div>${r.plein ? '' : `<aside class="cote">${croix(u)}<h2>${p.nom}</h2><p class="meta">${p.meta}</p>${details(p, u)}</aside>`}`;
  arret?.(); arret = jouer(id, F.querySelector('.jeu')); caler(r); F.showModal(); const s = F.querySelector('.seuil'), jeu = F.querySelector('.jeu'); s.focus({ preventScroll: true }); s.onclick = () => { if (s.classList.contains('parti')) return; s.classList.add('parti'); F.classList.add('ouverte'); F.querySelector('.x').focus({ preventScroll: true }); setTimeout(() => s.remove(), 500); if (id === 'medinaty') setTimeout(() => F.open && jeu.isConnected && jeu.montrer?.(), 500); }; await scene.entrer(id, r); if (!F.open) return; F.classList.add('la'); setTimeout(() => { if (F.open) scene.vivre(false); }, 450);
}
addEventListener('resize', () => { if (!dedans || !F.open) return; const r = cadre(dedans); if (!!r.plein !== F.classList.contains('plein')) return F.close(); caler(r); scene.cadrer(r); });
function ouvrir(id, e) {
  if (scene && !H.classList.contains('simple') && trouver(id)?.vues) return entrer(id); F.className = '';
  const p = trouver(id); if (!p?.vues) return; const u = t.ui; arret?.(); F.style.setProperty('--c', p.c); F.setAttribute('aria-label', p.nom);
  F.innerHTML = `<div class="tetef"><img src="${p.icone}" width="256" height="256" alt=""><div><h2>${p.nom}</h2><p>${p.meta}</p></div>${croix(u)}</div>
  <div class="corps"><section class="essai"><h3>${u.essayer}</h3><div class="jeu"></div>${mention(id)}</section>
  ${details(p, u)}</div>`;
  arret = jouer(id, F.querySelector('.jeu')); F.style.transformOrigin = e?.clientX ? `${e.clientX}px ${e.clientY}px` : '50% 60%'; F.showModal(); H.classList.add('bloque'); scene?.vivre(false); F.querySelector('.corps').scrollTop = 0; F.querySelector('.x').focus({ preventScroll: true }); if (id === 'medinaty' && !calme) setTimeout(() => F.open && F.querySelector('.jeu').montrer?.(), 700);
}
F.addEventListener('close', () => { if (F.open) return; arret?.(); arret = null; H.classList.remove('bloque'); F.innerHTML = ''; F.className = ''; if (dedans) { dedans = 'sort'; scene?.sortir().then(() => { dedans = null; H.classList.remove('dedans'); }); } else scene?.vivre(true); });
F.addEventListener('click', e => { if ((e.target === F && F.classList.contains('dans') === F.classList.contains('la')) || e.target.closest('.x')) F.close(); });

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'), b = e.target.closest('[data-app]');
  if (a) { e.preventDefault(); if (aller(a.hash.slice(1))) history.replaceState(null, '', a.hash === '#accueil' ? location.pathname + location.search : a.hash); }
  else if (b) ouvrir(b.dataset.app, e);
});
// vers l'histoire d'une application : on emporte la dernière image de la 3D, pour passer sans coupure
document.addEventListener('click', e => { const a = e.target.closest('a[data-histoire]'); if (!a || !scene || e.metaKey || e.ctrlKey) return; try { const ici = !F.open && Math.abs(scene.etat().p - 1 - APPS.findIndex(q => q.id === a.dataset.histoire)) < .3; if (ici) sessionStorage.pont = JSON.stringify({ i: scene.photo(), l: innerWidth, h: innerHeight, s: performance.now() / 1000, x: e.clientX / innerWidth - .5, y: e.clientY / innerHeight - .5, tactile: matchMedia('(pointer:coarse)').matches, bas: (m => m.offsetTop + m.offsetHeight)($(`#${a.dataset.histoire} .mot`)) }); else delete sessionStorage.pont; } catch {} });
async function charger() {
  setTimeout(() => { if (!scene) H.classList.remove('entree'); }, 4200);   // connexion lente : le texte d'abord, la 3D ensuite
  try { const m = await import('./scene.js'); await document.fonts.load('700 20px "Schibsted Grotesk"'); const nue = await m.creer($('#vue'), { role: t.ui.carteR, langue, entree: H.classList.contains('entree'), pret: () => H.classList.remove('entree'), sens: t.dir === 'rtl' ? -1 : 1, clic: (id, e) => id === 'carte' ? montrerCarte(e) : ouvrir(id, e) }); scene = nue; if (!H.classList.contains('entree')) scene.sansEntree(); window.vitrine = scene; mesurer(); scene.sauter(scene.etat().but); if (scrollY > 8) scene.passer(); $('#vue').classList.add('on'); H.classList.remove('charge'); }
  catch (e) { console.warn('3D indisponible', e); scene = null; H.classList.remove('charge', 'entree'); H.classList.add('simple'); ecrire(); }
}
let garde = ''; try { garde = localStorage.langue || ''; } catch {}
choisirLangue(new URLSearchParams(location.search).get('lang') || garde || 'fr'); if (calme) H.classList.add('simple'); ecrire();
addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', mesurer); new ResizeObserver(mesurer).observe($('main'));
if (calme) H.classList.remove('charge', 'entree'); else charger();
for (const n of ['pointerdown', 'keydown', 'wheel']) addEventListener(n, () => scene?.passer(), { passive: true });
const h = location.hash.slice(1); if (h) { document.fonts.ready.then(() => { aller(h, false); if (trouver(h)?.vues && new URLSearchParams(location.search).has('ouvrir')) ouvrir(h); }); }
