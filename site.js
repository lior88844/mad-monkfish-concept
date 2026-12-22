document.documentElement.classList.add('js');

const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const rows = [...document.querySelectorAll('.program [data-date]')];
rows.forEach(r => { r.id = 'd-' + r.dataset.date; });

/* ---- This week as seven bars of music, read from the schedule below ----
   A night with two sets gets two half notes, a concert night one whole note,
   a night without music a whole rest. The fish swims to tonight. */
(function week() {
  const wrap = document.getElementById('tonight');
  if (!wrap) return;
  const svg = wrap.querySelector('.staff');
  const acts = wrap.querySelector('.acts');
  const days = wrap.querySelector('.days');
  const fish = wrap.querySelector('.swim');
  const $ = k => document.querySelector(`[data-t="${k}"]`);
  const NS = 'http://www.w3.org/2000/svg';
  const el = (name, attrs, text) => {
    const n = document.createElementNS(NS, name);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  };

  const now = new Date();
  const monday = new Date(now); monday.setHours(12, 0, 0, 0);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  const LINES = [34, 50, 66, 82, 98], X0 = 90, W = 184;
  const G = { clef: '\uE050', whole: '\uE1D2', half: '\uE1D3', rest: '\uE4E3' };

  const lines = el('g', { class: 'lines' });
  LINES.forEach(y => lines.appendChild(el('line', { x1: 0, x2: 1400, y1: y, y2: y })));
  svg.appendChild(lines);
  svg.appendChild(el('text', { x: 14, y: 82 }, G.clef));

  const cards = document.createElement('ol');
  cards.className = 'week-cards';
  wrap.querySelector('.staff-wrap').after(cards);
  let todayIndex = 0;
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday); d.setDate(monday.getDate() + i);
    const key = iso(d), dow = d.getDay();
    const row = rows.find(r => r.dataset.date === key);
    const quiet = row ? row.classList.contains('quiet') : (dow === 1 || dow === 2);
    const concert = dow === 3 || dow === 4;
    const isToday = key === iso(now);
    if (isToday) todayIndex = i;
    const x = X0 + i * W;
    const g = el('g', isToday ? { class: 'today' } : {});
    if (isToday) g.appendChild(el('rect', { class: 'today-wash', x: x + 2, y: 18, width: W - 4, height: 96 }));
    if (quiet) g.appendChild(el('text', { x: x + 78, y: 50 }, G.rest));
    else if (concert) g.appendChild(el('text', { x: x + 74, y: 74 }, G.whole));
    else { g.appendChild(el('text', { x: x + 46, y: 82 }, G.half)); g.appendChild(el('text', { x: x + 112, y: 66 }, G.half)); }
    svg.appendChild(g);
    if (i < 6) svg.appendChild(el('line', { class: 'barline', x1: x + W, x2: x + W, y1: 34, y2: 98 }));

    const a = document.createElement('li');
    const label = row ? row.querySelector('h3').textContent : (quiet ? '' : 'Live Jazz!');
    if (row && !quiet) { const link = document.createElement('a'); link.href = '#' + row.id; link.textContent = label; a.appendChild(link); }
    else a.textContent = label;
    const dl = document.createElement('li');
    dl.textContent = d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' }) + (isToday ? ' · tonight' : '');
    if (isToday) { a.classList.add('today'); dl.classList.add('today'); }
    acts.appendChild(a); days.appendChild(dl);
    const card = document.createElement('li');
    card.className = (quiet ? 'quiet' : 'music') + (isToday ? ' today' : '');
    card.innerHTML = `<span class="wc-day"></span><span class="wc-act"></span>`;
    card.querySelector('.wc-day').textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + (isToday ? ' · tonight' : '');
    card.querySelector('.wc-act').textContent = label || 'No Music Tonight';
    cards.appendChild(card);
  }
  const end = X0 + 7 * W;
  svg.appendChild(el('line', { class: 'barline', x1: end, x2: end, y1: 34, y2: 98 }));
  svg.appendChild(el('rect', { class: 'final', x: end + 8, y: 33, width: 9, height: 66 }));

  /* the fish: swims in from the right to tonight's bar */
  const place = () => {
    const w = wrap.querySelector('.staff-inner').getBoundingClientRect().width;
    fish.style.setProperty('--to', `${((X0 + todayIndex * W + W / 2) / 1400) * w}px`);
    fish.style.setProperty('--end', `${w}px`);
  };
  place();
  addEventListener('resize', place);
  /* on a narrow screen, slide the sheet so tonight's bar is in view */
  const sw = wrap.querySelector('.staff-wrap');
  if (sw.scrollWidth > sw.clientWidth) sw.scrollLeft = Math.max(0, parseFloat(fish.style.getPropertyValue('--to')) - sw.clientWidth / 2);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    fish.classList.add('away');
    requestAnimationFrame(() => requestAnimationFrame(() => fish.classList.remove('away')));
  }

  /* tonight, in words, with a countdown */
  const dow = now.getDay();
  const row = rows.find(r => r.dataset.date === iso(now));
  const at = (h, m) => { const d = new Date(now); d.setHours(h, m, 0, 0); return d; };
  let act, sets, start, stop;
  if (row) {
    row.classList.add('is-tonight');
    act = 'Tonight: ' + row.querySelector('h3').textContent;
    if (row.classList.contains('quiet')) sets = (row.querySelector('div p') || {}).textContent || '';
    else if (dow === 3 || dow === 4) { sets = '(Mad Monkfish Concert Series)'; start = at(19, 0); stop = at(20, 30); }
    else { sets = '1st Show: 6:30pm to 8:15pm. 2nd Show: 8:30pm to 10pm.'; start = at(18, 30); stop = at(22, 0); }
  } else if (dow === 1 || dow === 2) {
    act = 'Tonight: No Music Tonight';
    sets = '(Open for Business) Live Jazz! Wednesday through Sunday.';
  } else {
    act = 'Tonight: Live Jazz!';
    sets = (dow === 3 || dow === 4) ? 'Ticketed concert. Look for it in our jazz schedule.' : '1st Show: 6:30pm to 8:15pm. 2nd Show: 8:30pm to 10pm.';
    start = (dow === 3 || dow === 4) ? at(19, 0) : at(18, 30);
    stop = (dow === 3 || dow === 4) ? at(20, 30) : at(22, 0);
  }
  $('act').textContent = act;
  $('sets').textContent = sets;
  const count = $('count');
  const tick = () => {
    if (!start) return;
    const t = new Date();
    if (t < start) {
      const mins = Math.round((start - t) / 60000), h = Math.floor(mins / 60), m = mins % 60;
      count.textContent = `Music starts in ${h ? h + ' h ' : ''}${m} min.`;
    } else count.textContent = t < stop ? 'Playing now.' : 'Tonight’s music has ended.';
  };
  tick(); setInterval(tick, 30000);
})();

/* ---- Menu tabs ---- */
(function tabs() {
  const buttons = [...document.querySelectorAll('.tabs [role="tab"]')];
  const panels = [...document.querySelectorAll('.panel')];
  const show = name => {
    buttons.forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    panels.forEach(p => p.classList.toggle('on', p.dataset.panel === name));
  };
  buttons.forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
  show('notes');
})();

/* ---- Entrances: each section's parts arrive in turn ---- */
(function reveal() {
  const items = [...document.querySelectorAll('.reveal')];
  if (!('IntersectionObserver' in window)) { items.forEach(i => i.classList.add('in')); return; }
  const groups = new Map();
  items.forEach(el => {
    const sec = el.closest('section') || document.body;
    const n = groups.get(sec) || 0;
    el.style.setProperty('--delay', `${Math.min(n, 6) * 80}ms`);
    groups.set(sec, n + 1);
  });
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach(i => io.observe(i));
})();

/* ---- Navigation: circle the section on screen ---- */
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

/* ---- Version switch for the pitch: same content, three looks ---- */
(function looks() {
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('.looks [data-look]')];
  const set = v => {
    root.dataset.look = v;
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.look === v)));
    try { localStorage.setItem('mm-look', v); } catch (e) {}
    const u = new URL(location.href); u.searchParams.set('look', v); history.replaceState(null, '', u);
    dispatchEvent(new Event('resize'));
  };
  buttons.forEach(b => b.addEventListener('click', () => set(b.dataset.look)));
  set(root.dataset.look || 'sheet');
})();
