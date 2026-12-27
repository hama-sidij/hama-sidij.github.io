// Une page d'histoire (Medinaty, L'karne…) : l'application est racontée au défilement.
// L'application est donnée par <html data-app="…"> ; ses textes et ses scènes sont dans histoires/.
import { t, trouver, projets, choisirLangue, langue, haute, CV, MAIL } from '../bureau/data.js';
import { COMMUN } from './histoires/textes.js';
import { ACCUEILS } from './apps.js';
import { langues } from './langues.js';
const $ = s => document.querySelector(s), H = document.documentElement, calme = matchMedia('(prefers-reduced-motion:reduce)').matches, VITRINE = 'index.html', APP = H.dataset.app, { textes: TEXTES, flips = [], statutsA = 0, rolesA = 0 } = await import(`./histoires/textes-${APP}.js`);
const STAT = APP === 'lkarne' ? ['#c0392b', '#2563eb', '#13803f'] : ['#b56a06', '#2563eb', '#13803f'], IMG = ['medinaty-signaler', 'medinaty-reclamations'];
let scene = null, x = null, role = 0, reperes = [], vu;
const marquer = langues($('.langues'), l => { const ou = scrollY / document.body.scrollHeight; choisirLangue(l); try { localStorage.langue = langue; } catch {} ecrire(); scene?.langue(langue, x, t.dir === 'rtl' ? -1 : 1); scrollTo({ top: ou * document.body.scrollHeight, behavior: 'instant' }); });
const trois = l => `<div class="trois">${l.map(([a, b]) => `<div><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>`;

function ecrire() {
  x = { ...COMMUN[langue], ...TEXTES[langue] }; const p = trouver(APP), suite = projets[(projets.findIndex(q => q.id === APP) + 1) % projets.length]; H.lang = langue; H.dir = t.dir; document.title = `${p.nom} | Hama Sidi Jekani`; H.style.setProperty('--c', p.c); H.style.setProperty('--b', p.c); marquer(langue);
  $('#nav').innerHTML = `<a class="retour" href="${VITRINE}#${APP}"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 10H3.5M9 4l-6 6 6 6"/></svg>${x.retour}</a>`;
  const plus = i => (i + 1 === statutsA ? `<ol class="statuts">${x.statuts.map((s, k) => `<li style="--s:${STAT[k]}">${s}</li>`).join('')}</ol>` : '') + (i + 1 === rolesA ? `<div class="roles">${x.roles.map(([a], k) => `<button data-role="${k}">${a}</button>`).join('')}</div><p class="dit" aria-live="polite"></p>` : '');
  const cote = i => (i % 2 ? 'autre' : ''), D = p.large ? 1 : (projets.findIndex(q => q.id === APP) % 2);   // le texte de départ est du même côté que dans la vitrine
  $('main').innerHTML = `
  <section class="etape hero ${cote(D)}" id="accueil"><div class="colle"><div class="mot"><img src="${p.icone}" width="256" height="256" alt=""><h1>${p.nom}</h1><p>${x.hero}</p><p class="actes"><a class="btn" href="#pas1">${x.suivre}</a><a class="btn clair" href="${VITRINE}?ouvrir#${APP}">${x.demo}</a></p></div><img class="fixe ${p.large ? 'large' : ''}" src="${ACCUEILS(APP, langue)}" alt=""></div></section>
  ${x.pas.map(([a, b], i) => `<section class="etape ${cote(i + D + 1)}" id="pas${i + 1}" ${i + 1 === rolesA || i + 1 === statutsA ? 'data-long' : ''}><div class="colle"><div class="mot"><h2>${a}</h2><p>${b}</p>${plus(i)}</div></div></section>`).join('')}
  <div class="libre" id="suite">
    <section class="l"><dl>${x.fiche.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    ${x.choix ? `<section class="l"><h2>${x.choix}</h2>${trois(x.choixL)}</section>
    <section class="l"><h2>${x.site}</h2><div class="deux">${IMG.map((f, i) => `<figure><img src="assets/${f}.webp" width="1600" height="1000" loading="lazy" alt=""><figcaption>${x.images[i]}</figcaption></figure>`).join('')}</div></section>
    <section class="mieux"><div class="l"><h2>${x.mieux}</h2>${trois(x.mieuxL)}</div></section>` : `<section class="mieux"><div class="l"><h2>${x.fait}</h2>${trois(p.points)}</div></section>
    <section class="l"><h2>${x.images}</h2><div class="vues" tabindex="0">${p.vues.map(([v, l]) => `<figure class="${haute(v) ? 'tel' : ''}"><img src="bureau/img/${v}.webp" alt="${l}" loading="lazy"><figcaption>${l}</figcaption></figure>`).join('')}</div><p class="mention">${p.note}</p></section>`}
    <section class="l bout"><h2>${x.fin}</h2><p><a class="btn" href="mailto:${MAIL}">${t.ui.contact}</a><a class="btn clair" href="${CV}" target="_blank" rel="noopener">${x.cv}</a><a class="btn clair" href="${VITRINE}#projets">${x.autres}</a></p></section>
    <a class="suivante" href="${suite.id}.html" style="--c:${suite.c}"><span class="l"><img src="${suite.icone}" width="256" height="256" alt=""><span><small>${x.suivante}</small><b>${suite.nom}</b></span><svg viewBox="0 0 20 20" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h13.5M11 4l6 6-6 6"/></svg></span></a>
    <p class="l credit">${x.credit} : <a href="https://sketchfab.com/3d-models/iphone-17-pro-max-87fc1df741384124a8ce0226d2b2058d" target="_blank" rel="noopener">iPhone 17 Pro Max, MajdyModels</a>, <a href="https://sketchfab.com/3d-models/macbook-pro-m3-16-inch-2024-8e34fc2b303144f78490007d91ff57c4" target="_blank" rel="noopener">MacBook Pro M3, jackbaeten</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, ${x.modif})</p>
  </div>`;
  vu?.disconnect(); if (!calme) { vu = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); vu.unobserve(e.target); } }), { threshold: .12 }); document.querySelectorAll('.libre h2,.libre dl>div,.libre figure,.trois>div').forEach(e => { e.classList.add('entre'); vu.observe(e); }); }
  choisir(role); mesurer();
}
const choisir = r => { if (!rolesA) return; role = r; scene?.role(r); document.querySelectorAll('[data-role]').forEach((b, i) => b.setAttribute('aria-pressed', i === r)); const d = $('.dit'); if (d && d.textContent !== x.roles[r][1]) d.textContent = x.roles[r][1]; };

/* ---- le défilement : une seule valeur U guide toute l'histoire ---- */
const blocs = () => [...document.querySelectorAll('.etape,#suite')], simple = () => H.classList.contains('simple');
const mesurer = () => { const v = $('#vue').clientHeight, y = e => e.getBoundingClientRect().top + scrollY; reperes = blocs().map(e => [y(e), Math.max(y(e), y(e) + e.offsetHeight - v)]); scene?.places(blocs().map(e => { const m = e.querySelector('.colle>.mot'); return m ? m.offsetTop + m.offsetHeight : 0; })); suivre(); };
function suivre() {
  const y = scrollY, d = reperes.length - 1; let U = 2 * d; for (let i = 0; i <= d; i++) { const [a, b] = reperes[i]; if (y < a) { const q = i ? reperes[i - 1][1] : 0; U = i ? 2 * i - 1 + (y - q) / Math.max(1, a - q) : 1; break; } if (y <= b && i < d) { U = b - a < 2 ? 2 * i + 1 : 2 * i + (y - a) / (b - a); break; } }
  U = Math.max(1, U); scene?.aller(U); const n = Math.min(d, Math.floor(U / 2)), r = U - 2 * n, p = r < 1 ? n : n + r - 1, k = p === n ? Math.min(1, r) : 1;
  if (!simple()) blocs().forEach((e, i) => { const m = e.id !== 'suite' && e.querySelector('.mot'); if (!m) return; const o = Math.max(0, 1 - Math.abs(p - i) * 2.6); m.style.opacity = o; m.style.transform = `translateY(${((i - p) * 60).toFixed(1)}px)`; m.inert = o < .3; });
  const st = simple() ? 2 : flips.filter(f => U >= f).length; document.querySelectorAll('.statuts li').forEach((l, i) => l.classList.toggle('actif', i === st));
  if (rolesA && !simple()) { const ro = p < rolesA ? 0 : p > rolesA ? 2 : Math.min(2, Math.floor(k * 3)); if (ro !== role) choisir(ro); }
  H.classList.toggle('defile', y > (simple() ? 30 : reperes[d][0] - 40));
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-role]'), a = e.target.closest('a[href^="#"]'); let y;
  if (b) { const i = +b.dataset.role; if (simple()) return choisir(i); const [u, v] = reperes[rolesA]; y = u + (v - u) * (i + .5) / 3; } else if (a) { e.preventDefault(); const q = reperes[1]; y = simple() ? q[0] : q[0] + (q[1] - q[0]) * .3; } else return;
  scrollTo({ top: y, behavior: calme ? 'instant' : 'smooth' });
});
const oter = () => { const i = $('#pont'); if (!i) return; i.classList.add('parti'); setTimeout(() => { i.remove(); scene?.degeler(); }, 720); };
async function charger() {
  setTimeout(() => { if (!scene) H.classList.remove('charge'); }, 4200);
  try {
    const [m, { default: histoire }] = await Promise.all([import('./histoire-moteur.js'), import(`./histoires/${APP}.js`)]); await document.fonts.load(`800 20px ${langue === 'ar' ? '"IBM Plex Sans Arabic"' : '"Schibsted Grotesk"'}`, langue === 'ar' ? 'ع' : 'a');
    scene = await m.creer($('#vue'), { histoire, flips, langue, textes: x, sens: t.dir === 'rtl' ? -1 : 1, pont: $('#pont') && scrollY < 8 ? window.pont : null }); window.histoire = scene; mesurer(); scene.role(role); scene.sauter(scene.etat().but); scene.demarrer(); requestAnimationFrame(() => requestAnimationFrame(() => { $('#vue').classList.add('on'); H.classList.remove('charge'); setTimeout(oter, $('#pont') ? 850 : 0); }));
  } catch (e) { console.warn('3D indisponible', e); scene = null; oter(); H.classList.remove('charge'); H.classList.add('simple'); ecrire(); }
}
let garde = ''; try { garde = localStorage.langue || ''; } catch {}
choisirLangue(new URLSearchParams(location.search).get('lang') || garde || 'fr'); if (calme) H.classList.add('simple'); ecrire();
addEventListener('scroll', suivre, { passive: true }); addEventListener('resize', mesurer); new ResizeObserver(mesurer).observe($('main'));
if (calme) { oter(); H.classList.remove('charge'); } else charger();
