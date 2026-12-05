const menu = document.getElementById('menu');
menu.addEventListener('click', () => {
  const open = document.getElementById('nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', open);
});
const results = document.getElementById('results');
document.getElementById('q').addEventListener('input', (e) => {
  const words = e.target.value.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
  results.replaceChildren();
  if (!words.length) return;
  const hits = window.CC_SEARCH
    .map((p) => {
      const title = p.t.toLowerCase(), all = title + ' ' + p.x.toLowerCase();
      if (!words.every((w) => all.includes(w))) return null;
      return { p, score: words.filter((w) => title.includes(w)).length };
    })
    .filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8);
  for (const { p } of hits) {
    const a = document.createElement('a'), s = document.createElement('small');
    a.href = p.u; a.textContent = p.t; s.textContent = p.x.slice(0, 120); a.append(s); results.append(a);
  }
  if (!hits.length) results.textContent = 'No matches.';
});
