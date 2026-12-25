/* Reads content/team.js and content/publications.js and fills the pages. */
{
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const url = s => /^https?:\/\//i.test(s || '') ? esc(s) : '';
// Turns "Key: value" text into records. A new record starts at each line with the first key.
function parse(text, first) {
  const out = []; let rec, key;
  for (const raw of (text || '').split('\n')) {
    const line = raw.trim();
    if (!line) { key = null; continue; }
    const m = line.match(/^([A-Za-z]+):\s*(.*)$/);
    const known = m && KEYS.includes(m[1].toLowerCase());
    if (known) {
      key = m[1].toLowerCase();
      if (key === first) out.push(rec = {});
      if (rec) rec[key] = m[2];
    } else if (rec) { key = key || 'bio'; rec[key] = ((rec[key] || '') + ' ' + line).trim(); }
  }
  return out;
}
const KEYS = 'name status role department graduation photo bio project linkedin github scholar orcid researchgate website title authors type venue year volume issue pages doi pdf themes'.split(' ');
const $ = s => document.querySelectorAll(s);
const fail = (el, file) => el.innerHTML = `<p>This list could not be read. Check content/${file} for a stray backtick or a deleted first or last line.</p>`;

/* photos: show initials until the file exists */
const initials = n => n.replace(/,.*$/, '').split(/\s+/).map(w => w[0]).filter((c, i, a) => i === 0 || i === a.length - 1).join('');
const watch = root => root.querySelectorAll('.photo img').forEach(i => {
  const gone = () => { const b = i.parentNode; if (b) b.textContent = i.dataset.initials; };
  if (i.complete && !i.naturalWidth) gone(); else i.addEventListener('error', gone);
});

/* people */
const LINKS = { linkedin: 'LinkedIn', github: 'GitHub', scholar: 'Google Scholar', orcid: 'ORCID', researchgate: 'ResearchGate', website: 'Website' };
const person = p => `<article class="person"><div class="photo"><img src="assets/photos/${encodeURIComponent(p.photo || 'none')}" alt="Portrait of ${esc(p.name)}" data-initials="${esc(initials(p.name))}"></div>
<div><h3 style="font-size:26px">${esc(p.name)}</h3><p class="role">${[p.role, p.department, p.graduation].filter(Boolean).map(esc).join('<br>')}</p>
<p>${esc(p.bio)}</p>${p.project ? `<p class="proj"><strong>Current project.</strong> ${esc(p.project)}</p>` : ''}
<div class="links">${Object.keys(LINKS).filter(k => url(p[k])).map(k => `<a href="${url(p[k])}">${LINKS[k]}</a>`).join('')}</div></div></article>`;
$('[data-team]').forEach(el => {
  if (window.TEAM === undefined) return fail(el, 'team.js');
  const list = parse(TEAM, 'name').filter(p => p.name && (/alum/i.test(p.status) ? 'alumni' : 'current') === el.dataset.team);
  if (!list.length) { el.closest('section').hidden = true; return; }
  el.innerHTML = list.map(person).join(''); watch(el);
});
watch(document);

/* publications */
const bibtex = p => {
  const au = p.authors.split(';').map(s => s.trim()), last = au[0].split(' ').pop().replace(/\W/g, '');
  const word = (p.title.match(/[A-Za-z]{5,}/) || ['paper'])[0].toLowerCase(), conf = /conf/i.test(p.type);
  const tex = s => s.replace(/([&%#_])/g, '\\$1');
  const f = { title: `{${tex(p.title)}}`, author: au.join(' and '), [conf ? 'booktitle' : 'journal']: tex(p.venue), year: p.year, volume: p.volume, number: p.issue, pages: (p.pages || '').replace('-', '--'), doi: p.doi };
  return `@${conf ? 'inproceedings' : 'article'}{${last.toLowerCase()}${p.year}${word},\n` + Object.entries(f).filter(e => e[1]).map(([k, v]) => `  ${k} = {${v}}`).join(',\n') + '\n}';
};
const authors = s => s.split(';').map(a => a.trim()).map(a => /Jhuma/.test(a) ? `<b>${esc(a)}</b>` : esc(a)).join(', ');
const doi = p => p.doi ? 'https://doi.org/' + encodeURI(p.doi) : '';
const where = p => `<i>${esc(p.venue)}</i>` + (p.volume ? ` ${esc(p.volume)}` : '') + (p.issue ? `(${esc(p.issue)})` : '') + (p.pages ? `, ${esc(p.pages.replace('-', '–'))}` : '') + ` (${esc(p.year)})`;
const paper = p => `<li><span class="yr">${esc(p.year)}</span><div><h3>${esc(p.title)}</h3><p>${authors(p.authors)}</p><p>${where(p)}</p>
<div class="links">${doi(p) ? `<a href="${esc(doi(p))}">doi:${esc(p.doi)}</a>` : ''}${url(p.pdf) ? `<a href="${url(p.pdf)}">${/pdf/i.test(p.pdf) ? 'PDF' : 'Free full text'}</a>` : ''}
<details><summary>BibTeX</summary><pre>${esc(bibtex(p))}</pre><button class="btn" type="button" data-copy>Copy BibTeX</button></details></div></div></li>`;
const pubs = window.PUBLICATIONS === undefined ? null : parse(PUBLICATIONS, 'title').filter(p => p.title && p.authors);
$('[data-pubs]').forEach(el => {
  if (!pubs) return fail(el, 'publications.js');
  const k = el.dataset.pubs;
  el.innerHTML = pubs.filter(p => k === 'latest' || (/conf/i.test(p.type) ? 'conference' : 'journal') === k).slice(0, k === 'latest' ? 3 : undefined).map(paper).join('');
});
$('[data-theme-papers]').forEach(el => {
  if (!pubs) return;
  el.innerHTML = pubs.filter(p => (p.themes || '').toLowerCase().includes(el.dataset.themePapers)).slice(0, 4)
    .map(p => `<li>${doi(p) ? `<a href="${esc(doi(p))}">${esc(p.title)}</a>` : esc(p.title)} <span>${esc(p.doi ? p.venue.replace(/^Proceedings.*\((\w+)\)$/, '$1') : p.venue)}, ${esc(p.year)}</span></li>`).join('');
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const pre = b.previousElementSibling;
  try { await navigator.clipboard.writeText(pre.textContent); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(pre); b.textContent = 'Selected, press Ctrl+C'; }
  setTimeout(() => b.textContent = 'Copy BibTeX', 2000);
});
}
