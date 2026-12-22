document.documentElement.classList.add('js');

/* ---- Tonight: worked out from the visitor's own clock ---- */
(function tonight() {
  const box = document.getElementById('tonight');
  if (!box) return;
  const $ = k => box.querySelector(`[data-t="${k}"]`);
  const now = new Date();
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = iso(now);
  const day = now.getDay(); // 0 Sun … 6 Sat
  $('date').textContent = 'Tonight, ' + now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const rows = [...document.querySelectorAll('[data-date]')];
  const match = rows.find(r => r.dataset.date === today);
  const at = (h, m) => { const d = new Date(now); d.setHours(h, m, 0, 0); return d; };

  let act, sets, start, end;
  if (match) {
    act = match.querySelector('h3').textContent;
    match.classList.add('is-tonight');
    const quiet = match.classList.contains('quiet');
    if (quiet) { sets = match.querySelector('div p').textContent; }
    else if (day === 3 || day === 4) { sets = 'Concert at 7 pm.'; start = at(19, 0); end = at(20, 30); }
    else { sets = 'First set 6:30 pm, second set 8:30 pm.'; start = at(18, 30); end = at(22, 0); }
  } else if (day === 1 || day === 2) {
    act = 'No music tonight';
    sets = 'The kitchen is open until 10 pm. Jazz is back on Wednesday.';
  } else {
    act = 'Live jazz tonight';
    sets = (day === 3 || day === 4) ? 'Ticketed concert at 7 pm.' : 'First set 6:30 pm, second set 8:30 pm.';
    start = (day === 3 || day === 4) ? at(19, 0) : at(18, 30);
    end = (day === 3 || day === 4) ? at(20, 30) : at(22, 0);
  }
  $('act').textContent = act;
  $('sets').textContent = sets;

  const count = $('count');
  function tick() {
    if (!start) return;
    const t = new Date();
    if (t < start) {
      const mins = Math.round((start - t) / 60000);
      const h = Math.floor(mins / 60), m = mins % 60;
      count.textContent = `Music starts in ${h ? h + ' h ' : ''}${m} min`;
    } else if (t < end) {
      count.textContent = 'Playing now';
    } else {
      count.textContent = 'Tonight\'s music has ended';
    }
  }
  tick();
  setInterval(tick, 30000);
})();

/* ---- Menu tabs ---- */
(function tabs() {
  const buttons = [...document.querySelectorAll('.tabs [role="tab"]')];
  const panels = [...document.querySelectorAll('.panel')];
  function show(name) {
    buttons.forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    panels.forEach(p => p.classList.toggle('on', p.dataset.panel === name));
  }
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  show('notes');
})();

/* ---- Entrances: each section's parts arrive in turn ---- */
(function reveal() {
  const items = [...document.querySelectorAll('.reveal')];
  if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
  const groups = new Map();
  items.forEach(el => {
    const sec = el.closest('section, article') || document.body;
    const n = groups.get(sec) || 0;
    el.style.setProperty('--delay', `${Math.min(n, 6) * 80}ms`);
    groups.set(sec, n + 1);
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach(i => io.observe(i));
})();

/* ---- Navigation: mark the section on screen ---- */
(function current() {
  const links = [...document.querySelectorAll('.bar nav a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const targets = [...map.keys()].map(id => document.getElementById(id)).filter(Boolean);
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.removeAttribute('aria-current'));
    map.get(e.target.id).setAttribute('aria-current', 'true');
  }), { rootMargin: '-45% 0px -50% 0px' });
  targets.forEach(t => io.observe(t));
})();
