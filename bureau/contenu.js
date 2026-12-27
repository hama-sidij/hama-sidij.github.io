// Le contenu de chaque fenêtre, et ce qui la rend vivante.
import { t, projets, trouver, haute, CERTS, FRISE, GH, LI, CV, MAIL, CREDLY, PHOTO, rond } from './data.js';
import { icones } from './icones.js';
import { essais, ia } from './essais.js';
import { signer } from './signature.js';

const img = (n, a = '') => `<img src="bureau/img/${n}.webp" alt="${a}" loading="lazy">`;
const u = () => t.ui;
function projet(p) {
  const n = projets[(projets.indexOf(p) + 1) % projets.length], lien = t.projets[p.id].lien;
  return `${p.tete ? `<section class="ecrans"><div class="defile">${p.vues.filter(v => haute(v[0])).map(v => `<figure>${img(v[0], v[1])}</figure>`).join('')}</div><button class="suite">${u().suite}<i>⌄</i></button></section>` : ''}<div class="head"><canvas aria-hidden="true"></canvas><div><h2>${p.nom}</h2><p>${p.texte}</p><p class="meta">${p.meta}</p>${lien ? `<a class="btn" href="${p.url}" ${p.id === 'medinaty' ? 'data-open="safari"' : 'target="_blank" rel="noopener"'}>${lien}</a>` : ''}</div>
  ${p.tete ? `<div class="phones">${p.tete.map(x => img(x, p.nom)).join('')}</div>` : `<div class="wide">${img(p.large, p.nom)}</div>`}</div>
  <section class="part essai" id="essai-${p.id}"><h3>${u().essayer}</h3><div class="jeu"></div><p class="mention">${u().demo}</p></section>
  <section class="part"><h3>${p.id === 'medinaty' ? u().marche : u().fait}</h3><div class="feat">${p.points.map(f => `<div><b>${f[0]}</b>${f[1]}</div>`).join('')}</div></section>
  <section class="part shots"><h3>${u().images}</h3><div class="row" tabindex="0" aria-label="${u().captures}">${p.vues.map(v => `<figure class="${haute(v[0]) ? 'p' : 'w'}">${img(v[0], v[1])}<figcaption>${v[1]}</figcaption></figure>`).join('')}</div></section>
  <section class="part next"><p>${p.note || ''}</p><button data-open="${n.id}">${u().ouvrir} ${n.nom}</button></section>`;
}
const P = {
  projets: () => '<div class="finder"><nav></nav><div class="droite"><header class="tirable"><button class="fl av"></button><button class="fl ap"></button><b></b><span class="vues" role="group"></span></header><div class="lieu defile"></div><footer></footer></div></div>',
  corbeille: () => `<div class="vide"><img src="${icones.corbeille}" alt="" width="110" height="110"><p>${u().corbeille}</p></div>`,
  lisez: () => `<div class="plain texte"><h2>Hama Sidi Jekani</h2><p>${u().role}</p><p>${u().aproposT}</p></div>`,
  parcours: () => '<div class="pa"></div>',
  photos: () => '<div class="ph"></div>',
  reglages: () => '<div class="rg"></div>',
  moi: () => '<div class="mo"></div>',
  safari: () => '<div class="sa"></div>',
  competences: () => '<div class="term defile" dir="ltr"><div class="sortie" aria-live="polite"></div><label class="saisie"><i>hama@mac ~ %</i><input autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" aria-label="Terminal"></label></div>',
  certificats: () => `<div class="plain"><h2>${t.certs.titre}</h2><div class="certs">${t.certs.liste.map((c, i) => `<figure><div class="carte">${img(CERTS[i], c[0])}</div><figcaption><b>${c[0]}</b>${c[1]}${i ? '' : `<br><a href="${CREDLY}" target="_blank" rel="noopener">${u().verifier}</a>`}</figcaption></figure>`).join('')}</div></div>`,
  cv: () => `<div class="plain"><div class="tete-cv"><h2>${u().cv}</h2><a class="btn plein" href="${CV}" target="_blank" rel="noopener">${u().pdf}</a></div><a class="papier" href="${CV}" target="_blank" rel="noopener" aria-label="${u().pdf}"><i></i><i></i><i></i></a></div>`,
  contact: () => '<div class="ml"></div>',
  ia: () => `<div class="ia"><div class="ardoise"><canvas width="280" height="280" aria-label="${t.ia.titre}"></canvas><button class="btn efface">${t.ia.effacer}</button></div><div class="avis-ia"><h2>${t.ia.titre}</h2><p>${t.ia.texte}</p><p class="dit" aria-live="polite">${t.ia.attend}</p><div class="barres" dir="ltr">${Array.from({ length: 10 }, (_, i) => `<div><i></i><b>${i}</b></div>`).join('')}</div><canvas class="vu12" width="12" height="12" aria-hidden="true"></canvas><p class="mention"></p></div></div>`
};
export const html = id => P[id] ? P[id]() : projet(trouver(id));

/* ---- Finder ---- */
let reprise = null, vueF = 'i';
const VUES = { i: '<path d="M2 2h5v5H2zM10 2h5v5h-5zM2 10h5v5H2zM10 10h5v5h-5z"/>', l: '<path d="M2 3h13v2H2zM2 7.5h13v2H2zM2 12h13v2H2z"/>', c: '<path d="M2 2h3.6v13H2zM6.8 2h3.6v13H6.8zM11.6 2h3.6v13h-3.6z"/>' };
function finder(c, api) {
  const nav = c.querySelector('nav'), lieu = c.querySelector('.lieu'), titre = c.querySelector('header b'), pied = c.querySelector('footer'), vues = c.querySelector('.vues'), [av, ap] = c.querySelectorAll('.fl');
  const nomP = u().projets, cap = u().captures, net = x => x.replace(/<[^>]+>/g, '');
  const item = (nom, src, type, faire, x = {}) => ({ nom, src, type, faire, ...x }), dossier = (nom, l) => item(nom, icones.dossier, 'dossier', () => aller(l), { l });
  const cv = () => item('CV Hama Sidi Jekani.pdf', icones.cv, 'pdf', () => api.ouvrir('cv'), { vu: 'bureau/img/cv.webp' }), txt = () => item(u().lisez + '.txt', icones.lisez, 'texte', () => api.ouvrir('lisez'), { texte: `<h2>Hama Sidi Jekani</h2><p>${u().role}</p><p><b>${u().but}</b></p><p>${u().aproposT}</p>` });
  const L = {
    bureau: [u().bureau, () => [dossier(nomP, 'projets'), cv(), txt()]],
    projets: [nomP, () => projets.map(p => item(p.nom, p.icone, 'app', () => api.ouvrir(p.id), { cl: 'app', app: p }))],
    documents: [u().documents, () => [cv(), txt(), ...t.certs.liste.map((x, i) => item(x[0], `bureau/img/${CERTS[i]}.webp`, 'image', () => api.ouvrir('certificats'), { cl: 'photo' }))]],
    captures: [cap, () => projets.map(p => dossier(p.nom, 'c-' + p.id))]
  };
  for (const p of projets) L['c-' + p.id] = [`${cap} › ${p.nom}`, () => p.vues.map(v => { const x = item(v[1], `bureau/img/${v[0]}.webp`, 'image', () => coup(x), { cl: 'photo', seule: true }); return x; })];
  const coup = x => x.l ? x.faire() : api.coup({ nom: x.nom, src: x.vu || x.src, texte: x.texte, app: x.app, faire: x.seule || x.app ? null : x.faire });
  let h = reprise || ['projets'], n = h.length - 1, choix = null, col = [];   // choix : l'élément survolé ou choisi au clavier, que la barre d'espace montre
  const aller = l => { h = h.slice(0, n + 1); h.push(l); n++; voir(); };
  const vise = (x, b) => { choix = x; lieu.querySelectorAll('.vise').forEach(e => e.classList.remove('vise')); b?.classList.add('vise'); };
  const menu = (e, x) => api.contexte(e, [{ nom: u().ouvrir, faire: x.faire }, ...(x.l ? [] : [{ nom: u().apercu, faire: () => coup(x), touche: '␣' }])]);
  const brancher = (b, x) => { b.onpointerenter = () => vise(x, b); b.onfocus = () => vise(x, b); b.oncontextmenu = e => { vise(x, b); menu(e, x); }; return b; };
  const fic = (x, cl, html, faire = x.faire) => { const b = document.createElement('button'); b.className = cl; b.innerHTML = html; b.querySelector('.n').textContent = x.nom; b.onclick = faire; return brancher(b, x); };
  const colonnes = () => {
    lieu.className = 'lieu cols defile'; lieu.innerHTML = '';
    [h[n], ...col.filter(x => x.l).map(x => x.l)].forEach((l, i) => { const d = document.createElement('div'); d.className = 'defile'; for (const x of L[l][1]()) { const b = fic(x, 'lg', `<img src="${x.src}" alt="" draggable="false"><span class="n"></span>${x.l ? '<i>›</i>' : ''}`, () => { col = col.slice(0, i); col.push(x); colonnes(); lieu.querySelectorAll('.cols>div')[i]?.querySelector('.pris')?.focus({ preventScroll: true }); vise(x); }); b.classList.toggle('pris', col[i]?.nom === x.nom); d.append(b); } lieu.append(d); });
    const x = col.at(-1); if (x && !x.l) { const d = document.createElement('div'); d.className = 'fiche defile'; d.innerHTML = `${x.texte ? `<div class="texte">${x.texte}</div>` : `<img class="${x.app ? 'app' : ''}" src="${x.vu || x.src}" alt="">`}<b class="n"></b><small>${u().types[x.type]}</small>${x.app ? `<p>${x.app.texte}</p>` : ''}<button class="btn plein">${x.seule ? u().apercu : u().ouvrir}</button>`; d.querySelector('.n').textContent = x.nom; d.querySelector('button').onclick = x.faire; lieu.append(d); }
    lieu.scrollLeft = 1e5;
  };
  const voir = () => {
    reprise = h.slice(0, n + 1); const d = h[n], [nom, liste] = L[d], its = liste(), v = api.mobile ? 'i' : vueF; choix = null; av.disabled = !n; ap.disabled = n === h.length - 1; lieu.innerHTML = ''; lieu.className = 'lieu defile';
    nav.querySelectorAll('button').forEach(b => b.classList.toggle('ici', d === b.dataset.l || (d.startsWith('c-') && b.dataset.l === 'captures'))); vues.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    titre.textContent = nom; pied.textContent = `${its.length} ${u().elements}`; col = [];
    if (v === 'c') return colonnes();
    if (v === 'l') { lieu.classList.add('ligne'); lieu.innerHTML = `<div class="ent"><span>${u().nomC}</span><span>${u().typeC}</span></div>`; its.forEach(x => lieu.append(fic(x, 'lg', `<span><img src="${x.src}" alt="" draggable="false"><span class="n"></span></span><small>${net(u().types[x.type])}</small>`))); return; }
    its.forEach((x, k) => { const b = fic(x, 'fic ' + (x.cl || ''), `<img src="${x.src}" alt="" draggable="false"><span class="n"></span>`); b.style.setProperty('--i', k); lieu.append(b); });
  };
  const vue = v => { if (v) { vueF = v; voir(); } return vueF; };
  nav.innerHTML = `<small>${u().favoris}</small>` + ['bureau', 'projets', 'documents', 'captures'].map(l => `<button data-l="${l}"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="#0a7aff" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${{ bureau: '<rect x="1.5" y="2.5" width="13" height="9" rx="1.5"/><path d="M5.5 14h5"/>', projets: '<path d="M1.5 4.5a1 1 0 0 1 1-1h3.6l1.6 1.8h5.8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1z"/>', documents: '<path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3"/>', captures: '<rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M2 12l4-4 3 3 2-2 3 3"/>' }[l]}</svg>${L[l][0]}</button>`).join('');
  vues.innerHTML = [['i', u().parIcones], ['l', u().enListe], ['c', u().enColonnes]].map(([v, m]) => `<button data-v="${v}" aria-label="${m}" title="${m}"><svg viewBox="0 0 17 17" width="16" height="16" fill="currentColor" aria-hidden="true">${VUES[v]}</svg></button>`).join(''); vues.onclick = e => { const b = e.target.closest('button'); if (b) vue(b.dataset.v); };
  nav.onclick = e => { const b = e.target.closest('button'); if (b) aller(b.dataset.l); };
  c.onkeydown = e => { if (e.key === ' ' && choix && !e.target.closest('header,nav')) { e.preventDefault(); e.stopPropagation(); coup(choix); return; } const s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!s) return; const l = [...lieu.querySelectorAll('.fic,.lg')], i = l.findIndex(b => b.classList.contains('vise')); if (l.length) { e.preventDefault(); l[(i + s + l.length) % l.length].focus(); } };
  api.menuPret({ vue, lieu: l => aller(l), apercu: () => coup(choix || L[h[n]][1]()[0]) });
  av.textContent = '‹'; ap.textContent = '›'; av.setAttribute('aria-label', '←'); ap.setAttribute('aria-label', '→'); av.onclick = () => { n--; voir(); }; ap.onclick = () => { n++; voir(); }; voir();
}

/* ---- Terminal ---- */
let histoire = [];
function terminal(c, api) {
  const T = t.term, s = c.querySelector('.sortie'), i = c.querySelector('input'), boite = c.querySelector('.term'); let k = histoire.length, arret = null;
  const ligne = (h, cl = '') => { const d = document.createElement('div'); d.className = cl; d.dir = 'auto'; d.innerHTML = h; s.append(d); boite.scrollTop = 1e6; return d; }, net = x => x.replace(/[&<>"]/g, m => `&#${m.charCodeAt()};`), table = l => l.forEach(([a, b]) => ligne(`<b>${a}</b><span>${b}</span>`, 'deux'));
  const outils = () => table(t.outils);
  const lance = q => {
    const x = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(), [m, ...r] = x.split(/\s+/), a = r.join(' ');
    const est = (...l) => l.includes(m), page = id => { ligne(`${T.ouvre} ${trouver(id).nom}…`, 'doux'); setTimeout(() => api.ouvrir(id), 260); };
    if (!x) return;
    if (est('aide', 'help', '?', 'مساعده', 'مساعدة')) table(T.aide);
    else if (est('projets', 'projects', 'ls')) projets.forEach(p => ligne(`<b>${p.nom}</b><span>${p.meta}</span>`, 'deux'));
    else if (est('ouvrir', 'open', 'cd', 'cat')) { const p = [...projets, trouver('cv'), trouver('parcours'), trouver('contact'), trouver('certificats'), trouver('ia')].find(p => a && (p.id.startsWith(a.replace(/\W/g, '')) || p.nom.toLowerCase().startsWith(a))); p ? page(p.id) : ligne(`${net(q)} : ${T.inconnu}`, 'faux'); }
    else if (projets.some(p => p.id === m)) page(m);
    else if (est('parcours', 'background')) page('parcours'); else if (est('cv', 'resume')) page('cv'); else if (est('contact', 'mail')) page('contact'); else if (est('certificats', 'certificates')) page('certificats'); else if (est('ia', 'ai')) page('ia');
    else if (est('outils', 'tools', 'skills')) outils();
    else if (est('whoami', 'quisuisje')) ligne(`Hama Sidi Jekani. ${t.ui.role}`);
    else if (est('date')) ligne(new Date().toLocaleString(t.code)); else if (est('pwd')) ligne('/Users/hama'); else if (est('echo')) ligne(net(q.trim().slice(5)));
    else if (est('langue', 'lang')) ['fr', 'en', 'ar'].includes(a) ? setTimeout(() => api.langue(a), 150) : ligne('fr, en, ar');
    else if (est('sombre', 'dark')) api.sombre(true); else if (est('clair', 'light')) api.sombre(false);
    else if (est('visite', 'tour')) setTimeout(api.visite, 200); else if (est('effacer', 'clear')) s.innerHTML = ''; else if (est('exit', 'quitter')) api.fermer();
    else if (m === 'sudo') { if (/^(recruter|hire|recrute|embaucher) hama/.test(a)) { ligne(T.secret, 'ok'); arret?.(); arret = pluie(c); setTimeout(() => { arret?.(); api.ouvrir('contact'); }, 3200); } else ligne(T.refus, 'faux'); }
    else ligne(`${net(q)} : ${T.inconnu}`, 'faux');
  };
  ligne(T.bienvenue, 'doux'); ligne(`<i>hama@mac ~ %</i> ${T.aide[2][0].split(', ')[1] || 'outils'}`, 'cmd'); outils();
  i.onkeydown = e => { if (e.key === 'Enter') { const q = i.value; i.value = ''; ligne(`<i>hama@mac ~ %</i> ${net(q)}`, 'cmd'); if (q.trim()) { histoire.push(q); k = histoire.length; } lance(q); boite.scrollTop = 1e6; } else if (e.key === 'ArrowUp' && k) { e.preventDefault(); i.value = histoire[--k]; } else if (e.key === 'ArrowDown') { e.preventDefault(); i.value = histoire[++k] ?? ''; k = Math.min(k, histoire.length); } };
  boite.addEventListener('click', () => { if (!String(getSelection())) i.focus({ preventScroll: true }); });
  api.menuPret({ lance: q => { ligne(`<i>hama@mac ~ %</i> ${net(q)}`, 'cmd'); lance(q); boite.scrollTop = 1e6; } });
  return () => arret?.();
}
function pluie(c) {   // la surprise : une pluie de données, puis le nom
  const cv = document.createElement('canvas'); cv.className = 'pluie'; c.append(cv); const g = cv.getContext('2d'), W = cv.width = c.clientWidth, H = cv.height = c.clientHeight, n = Math.ceil(W / 16), y = Array.from({ length: n }, () => -Math.random() * 40), t0 = performance.now(); let r, v = true;
  g.fillStyle = '#0c0f12'; g.fillRect(0, 0, W, H);
  const pas = x => { if (!v) return; r = requestAnimationFrame(pas); const e = (x - t0) / 1000; g.fillStyle = '#0c0f1222'; g.fillRect(0, 0, W, H); g.font = '15px ui-monospace,Menlo,monospace'; for (let i = 0; i < n; i++) { g.fillStyle = i % 5 ? '#39d98a' : '#ffb27a'; g.fillText('01HAMA∑λπ{}<>'[Math.random() * 13 | 0], i * 16, y[i] * 16); y[i] = y[i] * 16 > H ? -Math.random() * 12 : y[i] + .55; }
    if (e > .9) { g.globalAlpha = Math.min(1, (e - .9) * 2); g.fillStyle = '#0c0f12'; g.fillRect(0, H / 2 - 46, W, 92); g.font = `700 ${Math.min(52, W / 11)}px Gabarito,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('Hama Sidi Jekani', W / 2, H / 2); g.textAlign = 'start'; g.textBaseline = 'alphabetic'; g.globalAlpha = 1; } };
  r = requestAnimationFrame(pas); return () => { v = false; cancelAnimationFrame(r); cv.remove(); };
}

/* ---- Parcours : une frise à l'échelle, et le détail de l'étape choisie ---- */
let etapeVue = 0;
const APPS = {
  parcours(c, api) {
    const p = c.querySelector('.pa'), E = t.parcours.etapes, N = t.parcoursApp, A0 = 2023, A1 = 2029, X = a => (a - A0) / (A1 - A0) * 100, d = new Date(), auj = d.getFullYear() + d.getMonth() / 12;
    p.innerHTML = `<header><h2>${t.parcours.titre}</h2><p>${t.parcours.intro}</p></header><div class="frise" dir="ltr"><div class="annees">${Array.from({ length: A1 - A0 }, (_, i) => `<span style="left:${X(A0 + i)}%">${A0 + i}</span>`).join('')}</div>${['e', 's'].map(k => `<div class="voie"><small>${k === 'e' ? N.etudes : N.stages}</small>${FRISE.map((f, i) => f[2] === k ? `<button data-e="${i}" class="b-${k}" style="left:${X(f[0])}%;width:${X(f[1]) - X(f[0])}%;--i:${E.length - i}" aria-label="${E[i][1]}, ${E[i][0]}"><b>${f[1] - f[0] > 1 ? E[i][1] : ''}</b></button>` : '').join('')}</div>`).join('')}<i class="auj" style="left:${X(auj)}%"><span>${N.auj}</span></i></div><ol class="etapes">${E.map((e, i) => `<li><button data-e="${i}"><small>${e[0]}</small>${e[1]}</button></li>`).join('')}</ol><article aria-live="polite"></article>`;
    const art = p.querySelector('article'), va = i => {
      etapeVue = i = Math.max(0, Math.min(E.length - 1, i)); const e = E[i], f = FRISE[i], pr = projets.find(x => x.id === f[3]); p.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.e === i));
      art.className = ''; art.offsetWidth; art.className = 'entree k-' + f[2]; art.innerHTML = `<div><small>${e[0]}</small><h3>${e[1]}</h3><p>${e[2]}</p>${f[4].length ? `<b class="t">${f[2] === 's' ? N.outils : N.apprend}</b><ul>${f[4].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>${pr ? `<button class="lie" data-open="${pr.id}"><img src="${pr.icone}" alt="" width="84" height="84"><b>${pr.nom}</b><span>${N.lie}</span></button>` : ''}<nav><button class="fl" data-p="1" aria-label="${u().precedente}">‹</button><button class="fl" data-p="-1" aria-label="${u().suivante}">›</button></nav>`;
      art.querySelector('[data-p="1"]').disabled = i === E.length - 1; art.querySelector('[data-p="-1"]').disabled = !i; };
    p.addEventListener('click', e => { const b = e.target.closest('[data-e],[data-p]'); if (b) va(b.dataset.e ? +b.dataset.e : etapeVue + +b.dataset.p); });
    c.onkeydown = e => { const s = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (s) { e.preventDefault(); va(etapeVue + s); } };
    api.menuPret({ va, pas: s => va(etapeVue + s) }); va(etapeVue);
  },
  /* ---- Mail ---- */
  contact(c, api) {
    const m = c.querySelector('.ml'), M = t.mail, net = x => x.replace(/[&<>"]/g, k => `&#${k.charCodeAt()};`); let ici = 0;
    m.innerHTML = `<aside><button class="btn plein nv">${u().nouveau}</button><b class="ici">${M.reception}<i>${M.msgs.length}</i></b><a href="${LI}" target="_blank" rel="noopener">LinkedIn</a><a href="${GH}" target="_blank" rel="noopener">GitHub</a></aside><div class="liste defile"><header class="tirable"><b>${M.reception}</b><small>${M.msgs.length} ${u().messages}</small></header>${M.msgs.map((x, i) => `<button data-m="${i}">${rond()}<span><b>Hama Sidi Jekani</b><strong>${x[0]}</strong><small>${x[1].split('\n\n')[1]}</small></span></button>`).join('')}<button class="btn plein nv etroit">${u().nouveau}</button></div><section class="lecture defile"></section>`;
    const l = m.querySelector('.lecture'), marque = () => m.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-current', +b.dataset.m === ici)), retour = `<button class="rt">‹ ${M.reception}</button>`;
    const lire = i => { ici = i; marque(); const [o, x, k] = M.msgs[i]; l.className = 'lecture defile entree'; l.innerHTML = `${retour}<h3>${o}</h3><div class="de">${rond()}<span><b>Hama Sidi Jekani</b><small dir="ltr">${MAIL}</small></span></div>${x.split('\n\n').map(p => `<p>${p}</p>`).join('')}<div class="jointes">${k === 'cv' ? `<button data-open="cv"><img src="${icones.cv}" alt="" width="40" height="40">CV Hama Sidi Jekani.pdf</button>` : k === 'medinaty' ? `<button data-open="medinaty"><img src="${trouver('medinaty').icone}" alt="" width="40" height="40">Medinaty</button>` : `<a href="${LI}" target="_blank" rel="noopener">LinkedIn</a><a href="${GH}" target="_blank" rel="noopener">GitHub</a>`}</div><button class="btn plein rep">${M.repondre}</button>`; };
    const ecrire = (objet = '', texte = '') => { ici = -1; marque(); m.classList.add('ouvert'); l.className = 'lecture defile entree'; l.innerHTML = `<form>${retour}<div class="puces">${M.idees.map((x, i) => `<button type="button" data-i="${i}">${x[0]}</button>`).join('')}</div><label><span>${M.a}</span><b dir="ltr">${MAIL}</b></label><label><span>${M.objet}</span><input name="o" value="${net(objet)}" autocomplete="off"></label><textarea name="m" placeholder="${M.ici}" aria-label="${M.ici}">${net(texte)}</textarea><div class="pied"><button class="btn plein envoi">${M.envoyer}<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true"><path d="M2 11L22 2 13 22l-3-8z" fill="currentColor"/></svg></button><p>${M.aide}</p></div></form>`;
      const f = l.querySelector('form'); f.onsubmit = e => { e.preventDefault(); f.classList.add('part'); setTimeout(() => { location.href = `mailto:${MAIL}?subject=${encodeURIComponent(f.o.value)}&body=${encodeURIComponent(f.m.value)}`; l.innerHTML = `${retour}<div class="vide"><svg viewBox="0 0 24 24" width="64" height="64" aria-hidden="true"><path d="M2 11L22 2 13 22l-3-8z" fill="#1687e0"/></svg><p>${M.parti}<br><b dir="ltr">${MAIL}</b></p></div>`; }, 620); };
      f.onclick = e => { const b = e.target.closest('[data-i]'); if (b) { const x = M.idees[b.dataset.i]; f.o.value = x[1]; f.m.value = x[2]; f.m.focus(); f.m.setSelectionRange(x[2].length, x[2].length); } }; if (!api.mobile) f.m.focus({ preventScroll: true }); };
    m.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { lire(+b.dataset.m); m.classList.add('ouvert'); } else if (b.matches('.nv')) ecrire(); else if (b.matches('.rep')) ecrire('Re: ' + M.msgs[ici][0]); else if (b.matches('.rt')) { e.preventDefault(); m.classList.remove('ouvert'); if (ici < 0) lire(0); } });
    c.montrer = () => ecrire(M.idees[0][1], M.idees[0][2]); api.menuPret({ ecrire }); lire(0);
  },
  /* ---- Photos ---- */
  photos(c, api) {
    const p = c.querySelector('.ph'), toutes = projets.flatMap(x => x.vues.map(v => ({ p: x, n: v[0], nom: v[1] }))); let L = toutes, k = -1;
    p.innerHTML = `<nav><small>Albums</small>${[['', u().toutes], ...projets.map(x => [x.id, x.nom])].map(([i, n]) => `<button data-a="${i}">${n}</button>`).join('')}</nav><div class="droite"><header class="tirable"><b></b></header><div class="mur defile"></div></div><div class="loupe-ph" hidden><button class="fl" data-d="-1" aria-label="‹">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="fl" data-d="1" aria-label="›">›</button><button class="fl x" aria-label="${u().retour}">×</button></div>`;
    const mur = p.querySelector('.mur'), g = p.querySelector('.loupe-ph');
    const album = a => { p.querySelector('header b').textContent = projets.find(x => x.id === a)?.nom || u().toutes; L = a ? toutes.filter(x => x.p.id === a) : toutes; voir(-1); p.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('ici', b.dataset.a === a)); mur.innerHTML = L.map((x, i) => `<button data-n="${i}" class="${haute(x.n) ? 'h' : 'l'}" style="--i:${Math.min(i, 14)}" aria-label="${x.p.nom}, ${x.nom}"><img src="bureau/img/${x.n}.webp" alt="" draggable="false"></button>`).join(''); mur.scrollTop = 0; };
    const voir = (i, b) => { k = i; g.hidden = i < 0; if (i < 0) return; const x = L[i], im = g.querySelector('img'); im.src = `bureau/img/${x.n}.webp`; im.alt = x.nom; g.querySelector('figcaption').textContent = `${x.p.nom}, ${x.nom}`; if (b && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const r = b.getBoundingClientRect(), z = im.getBoundingClientRect(); if (z.width) im.animate([{ transform: `translate(${r.x + r.width / 2 - z.x - z.width / 2}px,${r.y + r.height / 2 - z.y - z.height / 2}px) scale(${r.width / z.width})` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.2,.9,.3,1)' }); } g.querySelector('.x').focus({ preventScroll: true }); };
    p.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.a !== undefined) album(b.dataset.a); else if (b?.dataset.n) voir(+b.dataset.n, b.firstChild); else if (b?.dataset.d) voir((k + +b.dataset.d + L.length) % L.length); else if (b?.matches('.x') || e.target === g) voir(-1); });
    c.onkeydown = e => { if (k < 0) return; const s = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (s) { e.preventDefault(); voir((k + s + L.length) % L.length); } if (e.key === 'Escape') { e.stopPropagation(); voir(-1); } };
    api.menuPret({ album }); album('');
  },
  /* ---- Réglages ---- */
  reglages(c, api) {
    const g = c.querySelector('.rg'), G = t.reg, sombre = document.documentElement.classList.contains('sombre'), D = api.dock(), S = [['apparence', G.apparence, '#1c1c1e', '◐'], ['fond', u().fond, '#23a6d5', '❀'], ['dock', G.dock, '#1c1c1e', '▬'], ['ecran', G.ecran, '#0a7aff', '☀'], ['langue', G.langue, '#0a7aff', 'A'], ['infos', G.infos, '#8e8e93', 'i']];
    const corps = {
      apparence: `<div class="choix ap2">${[['0', G.clair], ['1', G.sombre]].map(([v, n]) => `<button data-s="${v}" aria-pressed="${sombre === (v === '1')}"><i class="s${v}"></i>${n}</button>`).join('')}</div>`,
      fond: `<div class="choix">${u().fonds.map((n, i) => `<button data-fd="${i}" aria-pressed="${api.fond() === i}"><i data-f="${i}"></i>${n}</button>`).join('')}</div>`,
      dock: `<label class="lig"><span>${G.taille}</span><input type="range" name="t" min=".75" max="1.35" step=".05" value="${D.t}"></label><label class="lig"><span>${G.loupe}</span><input type="checkbox" role="switch" ${D.g ? 'checked' : ''}></label>`,
      ecran: `<label class="lig"><span>${u().luminosite}</span><input type="range" name="l" min="45" max="100" value="${api.lumiere()}"></label>`,
      langue: api.langues.map(([l, n]) => `<button class="lig" data-l="${l}" lang="${l}"><span>${n}</span><em>${document.documentElement.lang === l ? '✓' : ''}</em></button>`).join(''),
      infos: `<div class="lig"><span>${u().aproposT}</span></div>` };
    g.innerHTML = `<nav><button class="profil" data-open="moi">${rond()}<span><b>Hama Sidi Jekani</b><small>${trouver('moi').nom}</small></span></button>${S.map(([i, n, k, s]) => `<button data-r="${i}"><i style="background:${k}">${s}</i>${n}</button>`).join('')}</nav><div class="droite"><header class="tirable"><b></b></header><div class="defile">${S.map(([i, n]) => `<section data-p="${i}"><h3>${n}</h3><div class="bloc">${corps[i]}</div></section>`).join('')}</div></div>`;
    const va = i => { APPS.reglages.ici = i; g.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('ici', b.dataset.r === i)); g.querySelectorAll('[data-p]').forEach(s => s.classList.toggle('ici', s.dataset.p === i)); g.querySelector('header b').textContent = S.find(x => x[0] === i)[1]; };
    g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.r) va(d.r); if (d.fd) api.fond(+d.fd); if (d.s) api.sombre(d.s === '1'); if (d.l) api.langue(d.l); if (d.fd || d.s) b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    g.addEventListener('input', e => { const i = e.target; if (i.name === 't') api.dock({ t: +i.value }); else if (i.name === 'l') api.lumiere(+i.value); else api.dock({ g: i.checked ? .42 : 0 }); });
    api.menuPret({ va }); va(APPS.reglages.ici || 'apparence');
  },
  /* ---- À propos de moi ---- */
  moi(c) {
    const E = t.parcours.etapes, M = t.moi;
    c.querySelector('.mo').innerHTML = `${rond('grand')}<h2>Hama Sidi Jekani</h2><p>${u().role}</p><dl><dt>${M.formation}</dt><dd>${E[0][1]}<small>${E[0][2]} ${E[0][0]}</small></dd><dt>${M.dernier}</dt><dd>${E[1][1]}<small>${E[1][2].split('.')[0]}. ${E[1][0]}</small></dd><dt>${t.outils[3][0]}</dt><dd>${t.outils[3][1]}</dd></dl><div class="actions"><button class="btn plein" data-open="cv">${u().cv}</button><button class="btn" data-open="parcours">${trouver('parcours').nom}</button><a class="btn" href="${LI}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${GH}" target="_blank" rel="noopener">GitHub</a><button class="btn" data-carte>${u().carte}</button></div><canvas class="sig" width="2496" height="480" aria-hidden="true"></canvas>`;
    const s = c.querySelector('.sig'); signer(s, { encre: getComputedStyle(s).color, attente: 500, fixe: matchMedia('(prefers-reduced-motion:reduce)').matches });
  },
  /* ---- Safari ---- */
  safari(c, api) {
    const s = c.querySelector('.sa'), O = { medinaty: ['Medinaty', 'hama-sidij.github.io/medinaty.html'], github: ['GitHub', 'github.com/hama-sidij'] }; let ici = '';
    s.innerHTML = `<header><div class="onglets">${Object.entries(O).map(([i, o]) => `<button data-o="${i}">${o[0]}</button>`).join('')}</div><div class="adr" dir="ltr"><svg viewBox="0 0 14 16" width="11" height="13" aria-hidden="true"><path d="M3 7V4.5a4 4 0 0 1 8 0V7" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="1.5" y="7" width="11" height="8" rx="2" fill="currentColor"/></svg><span></span></div></header><div class="toile"></div>`;
    const z = s.querySelector('.toile'), page = i => { if (ici === i) return; ici = i; s.querySelectorAll('[data-o]').forEach(b => b.setAttribute('aria-selected', b.dataset.o === i)); s.querySelector('.adr span').textContent = O[i][1]; z.innerHTML = '';
      if (i === 'medinaty') { const f = document.createElement('iframe'); f.src = 'medinaty.html'; f.title = 'Medinaty'; z.className = 'toile charge'; f.onload = () => { z.className = 'toile'; try { f.contentDocument.addEventListener('click', e => { const a = e.target.closest?.('a'); if (!a) return; const h = a.getAttribute('href') || ''; if (/^(\.\/|index\.html|\/)?(#.*)?$/.test(h) && !h.startsWith('#')) { e.preventDefault(); api.ouvrir(h.split('#')[1] || 'projets'); } else if (/^https?:/.test(h)) { a.target = '_blank'; a.rel = 'noopener'; } }, true); f.contentDocument.addEventListener('pointerdown', () => c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))); } catch {} }; z.append(f); }
      else z.innerHTML = `<div class="gh">${rond()}<h2>Hama Sidi Jekani</h2><p dir="ltr">hama-sidij</p><a class="depot" href="${GH}/lkarne" target="_blank" rel="noopener"><img src="${trouver('lkarne').icone}" alt="" width="52" height="52"><span><b dir="ltr">lkarne</b>${trouver('lkarne').texte}</span></a><a class="btn plein" href="${GH}" target="_blank" rel="noopener">${u().visiteGit}</a></div>`; };
    s.querySelector('.onglets').onclick = e => { const b = e.target.closest('[data-o]'); if (b) page(b.dataset.o); }; api.menuPret({ page }); page('medinaty');
  }
};

export function monter(id, c, api) {
  if (id === 'projets') return finder(c, api); if (id === 'competences') return terminal(c, api); if (id === 'ia') return ia(c, t.ia); if (APPS[id]) return APPS[id](c, api);
  c.querySelector('.suite')?.addEventListener('click', () => c.querySelector('.head').scrollIntoView({ behavior: 'smooth' }));
  if (id === 'certificats') c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--px', ((e.clientX - r.x) / r.width - .5).toFixed(3)); c.style.setProperty('--py', ((e.clientY - r.y) / r.height - .5).toFixed(3)); };
  if (essais[id]) { c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--px', ((e.clientX - r.x) / r.width - .5).toFixed(3)); c.style.setProperty('--py', ((e.clientY - r.y) / r.height - .5).toFixed(3)); }; return essais[id](c.querySelector('.jeu'), t.essai, t); }
}
