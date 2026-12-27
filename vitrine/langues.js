// Une seule icône pour les trois langues : elle ouvre un petit menu.
const NOMS = { fr: 'Français', en: 'English', ar: 'العربية' }, TITRE = { fr: 'Langue', en: 'Language', ar: 'اللغة' };
export function langues(c, choisir) {
  c.innerHTML = `<button class="globe" aria-haspopup="true" aria-expanded="false" aria-controls="listeLangues"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><path d="M2.8 12h18.4M12 2.8c-5.2 5.4-5.2 13 0 18.4M12 2.8c5.2 5.4 5.2 13 0 18.4"/></svg></button><div id="listeLangues" hidden>${Object.entries(NOMS).map(([l, n]) => `<button data-l="${l}" lang="${l}">${n}</button>`).join('')}</div>`;
  const b = c.firstElementChild, m = c.lastElementChild, ouvrir = v => { m.hidden = !v; b.setAttribute('aria-expanded', v); };
  b.onclick = () => { ouvrir(m.hidden); if (!m.hidden) m.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); };
  m.onclick = e => { const l = e.target.closest('[data-l]')?.dataset.l; if (!l) return; ouvrir(false); b.focus({ preventScroll: true }); choisir(l); };
  addEventListener('pointerdown', e => { if (!c.contains(e.target)) ouvrir(false); });
  c.addEventListener('keydown', e => { const L = [...m.children], i = L.indexOf(document.activeElement); if (e.key === 'Escape' && !m.hidden) { ouvrir(false); b.focus(); } else if (i >= 0 && /Arrow(Down|Up)/.test(e.key)) { e.preventDefault(); L[(i + (e.key === 'ArrowDown' ? 1 : 2)) % 3].focus(); } });
  c.addEventListener('focusout', e => { if (e.relatedTarget && !c.contains(e.relatedTarget)) ouvrir(false); });
  return l => { b.setAttribute('aria-label', TITRE[l]); m.querySelectorAll('[data-l]').forEach(x => x.setAttribute('aria-pressed', x.dataset.l === l)); };
}
