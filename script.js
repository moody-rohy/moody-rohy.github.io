/* =========================================================
   EDIT YOUR CONTENT HERE
   FEATURED is the big project card. PROJECTS is the list below it.
   To add a code link, paste the GitHub URL into repo: '...'
   ========================================================= */

const FEATURED = {
  kicker: 'Team project in ANSI C',
  title: 'Hospital Management System',
  summary: 'A console-based hospital management system built by a student team in ANSI C. I owned the Patient module, covering everything a patient does from booking to paying.',
  points: [
    'Appointment booking',
    'Payments',
    'Complaint management'
  ],
  tech: ['C', 'ANSI C', 'Team project'],
  repo: '',
  /* the console screen shown beside the card */
  terminal: [
    ['c', '$ ./hospital'],
    ['', ''],
    ['', '<k>==== Patient Menu ====</k>'],
    ['', '  1. Book an appointment'],
    ['', '  2. Make a payment'],
    ['', '  3. File a complaint'],
    ['', '  0. Log out'],
    ['', ''],
    ['', 'Choose an option: <s>1</s>']
  ]
};

const PROJECTS = [
  {
    title: 'FixIT AI Chatbot',
    role: 'Team project',
    description: 'A support chatbot on Botpress that combines rule-based knowledge representation with OpenAI integration.',
    tech: ['Botpress', 'OpenAI', 'Knowledge representation'],
    repo: '', demo: ''
  },
  {
    title: 'Custom trading indicators',
    role: 'Solo',
    description: 'My own TradingView indicators in Pine Script v6, plus an open-source indicator I ported to FXReplay\'s JavaScript scripting environment.',
    tech: ['Pine Script v6', 'JavaScript', 'TradingView'],
    repo: '', demo: ''
  },
  {
    title: 'Assembly Shape Generator',
    role: 'Team project',
    description: 'A shape generator written in NASM x86-64 assembly. I also wrote the comparative report that went with it.',
    tech: ['x86-64 assembly', 'NASM'],
    repo: '', demo: ''
  },
  {
    title: 'This portfolio',
    role: 'Solo',
    description: 'Built without frameworks. The chart at the top is drawn in JavaScript and marks my real milestones.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/moody-rohy/moody-rohy.github.io', demo: ''
  }
];

/* a 1 after the name shows it in bold as a main skill */
const SKILLS = {
  'Languages': [['C', 1], ['Python', 1], ['Java', 1], ['SQL', 1], ['x86-64 assembly'], ['Pine Script'], ['HTML, CSS, JavaScript']],
  'Computing': [['Object-oriented design', 1], ['Data analysis'], ['Databases & data modelling'], ['Systems analysis & UML'], ['AI fundamentals']],
  'Systems & tools': [['Linux', 1], ['Networking'], ['System administration'], ['Git & GitHub', 1], ['SAP S/4HANA (MM)', 1], ['Botpress']],
  'Markets & business': [['Market & trend analysis', 1], ['Risk management', 1], ['Budgeting & forecasting'], ['Accounting principles'], ['TradingView, FXReplay']]
};

const COURSEWORK = {
  'Programming': ['Introduction to C Programming', 'Programming with Python', 'Object Oriented Development with Java', 'Programming for Data Analysis'],
  'Systems & networks': ['Introduction to Networking', 'System and Network Administration', 'System Software and Computing Concepts', 'Integrated Computer Systems'],
  'Software & data': ['Systems Analysis and Design', 'System Development Methods', 'Introduction to Databases'],
  'AI, maths & business': ['Introduction to Artificial Intelligence', 'Mathematical Concepts for Computing', 'Integrated Business Processes with SAP ERP', 'Innovation Process', 'Fundamentals of Entrepreneurship']
};

/* Hero chart milestones: at = position along the chart, from 0 to 1 */
const MILESTONES = [
  { at: 0.12, title: 'High school, 3.96 GPA', when: 'Abu Dhabi, 2025', below: true },
  { at: 0.36, title: 'Started CS at APU', when: 'Kuala Lumpur, 2025' },
  { at: 0.58, title: 'Hospital system in C', when: 'Team project', below: true },
  { at: 0.76, title: 'Own trading indicators', when: 'Pine Script v6', hideSmall: true },
  { at: 0.95, title: 'Graduating', when: '2028' }
];

/* ========================================================= */

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const chips = (list) => `<div class="chips">${list.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero chart ---------- */
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

function buildChart() {
  const svg = $('chartSvg');
  const fig = svg.closest('.chart');
  const W = 1200, H = 320, N = 64, padTop = 78, padBot = 46;
  const r = rng(20280);
  let p = 100; const data = [];
  for (let i = 0; i < N; i++) {
    const o = p;
    const c = o + 1.25 + (r() - 0.46) * 7;
    const h = Math.max(o, c) + r() * 3.5;
    const l = Math.min(o, c) - r() * 3.5;
    data.push({ o, c, h, l }); p = c;
  }
  const lo = Math.min(...data.map((d) => d.l)), hi = Math.max(...data.map((d) => d.h));
  const y = (v) => H - padBot - ((v - lo) / (hi - lo)) * (H - padTop - padBot);
  const step = W / N, bw = step * 0.56;
  const total = reduced ? 0 : 1600;
  let out = '';
  const ma = data.map((d, i) => { const s = data.slice(Math.max(0, i - 7), i + 1); return s.reduce((a, b) => a + b.c, 0) / s.length; });
  out += `<polyline points="${ma.map((v, i) => `${(i + .5) * step},${y(v)}`).join(' ')}" fill="none" stroke="var(--blue)" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".55"/>`;
  data.forEach((d, i) => {
    const col = d.c >= d.o ? 'var(--bull)' : 'var(--bear)';
    const x = i * step + (step - bw) / 2, cx = (i + .5) * step;
    const top = y(Math.max(d.o, d.c)), bh = Math.max(2, Math.abs(y(d.o) - y(d.c)));
    const delay = reduced ? 0 : Math.round((i / N) * total);
    out += `<g class="candle" style="animation-delay:${delay}ms"><line x1="${cx}" x2="${cx}" y1="${y(d.h)}" y2="${y(d.l)}" stroke="${col}" stroke-width="1.5" vector-effect="non-scaling-stroke"/><rect x="${x}" y="${top}" width="${bw}" height="${bh}" rx="1.5" fill="${col}"/></g>`;
  });
  svg.innerHTML = out;

  $('chartNotes').innerHTML = MILESTONES.map((m) => {
    const i = Math.min(N - 1, Math.round(m.at * (N - 1)));
    const d = data[i];
    const left = ((i + .5) / N) * 100;
    const top = (m.below ? y(d.l) : y(d.h)) / H * 100;
    const delay = reduced ? 0 : Math.round(m.at * total) + 250;
    const tx = left > 85 ? '-88%' : left < 15 ? '-12%' : '-50%';
    const ty = m.below ? '14px' : 'calc(-100% - 14px)';
    return `<div class="note${m.below ? ' below' : ''}${m.hideSmall ? ' note-sm-hide' : ''}" style="left:${left}%;top:${top}%;animation-delay:${delay}ms;transform:translate(${tx},${ty});--tick:${tx === '-88%' ? '88%' : tx === '-12%' ? '12%' : '50%'}"><strong>${esc(m.title)}</strong><span>${esc(m.when)}</span></div>`;
  }).join('');

  if (!reduced) fig.classList.add('animate');

  const last = data[N - 1].c, first = data[0].o;
  const pct = ((last - first) / first) * 100;
  const el = $('chartPrice');
  if (reduced) { el.textContent = `+${pct.toFixed(1)}%`; return; }
  const t0 = performance.now();
  const tick = (t) => {
    const k = Math.min(1, (t - t0) / total);
    el.textContent = `+${(pct * k).toFixed(1)}%`;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------- Content ---------- */
function renderWork() {
  const f = FEATURED;
  const term = f.terminal.map(([cls, line]) => {
    const html = esc(line).replace(/&lt;k&gt;(.*?)&lt;\/k&gt;/g, '<span class="k">$1</span>').replace(/&lt;s&gt;(.*?)&lt;\/s&gt;/g, '<span class="s">$1</span>');
    return cls === 'c' ? `<span class="c">${html}</span>` : html;
  }).join('\n');
  $('featured').innerHTML = `
    <article class="featured">
      <div class="featured-body">
        <p class="featured-kicker">${esc(f.kicker)}</p>
        <h3>${esc(f.title)}</h3>
        <p>${esc(f.summary)}</p>
        <ul class="points">${f.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>
        ${chips(f.tech)}
        ${f.repo ? `<div class="links"><a href="${esc(f.repo)}" target="_blank" rel="noopener">View code on GitHub</a></div>` : ''}
      </div>
      <div class="featured-visual" aria-hidden="true"><code class="terminal">${term}</code></div>
    </article>`;

  $('workList').innerHTML = PROJECTS.map((p) => `
    <li class="work-item">
      <h3>${esc(p.title)}<span class="role">${esc(p.role)}</span></h3>
      <div>
        <p>${esc(p.description)}</p>
        ${(p.repo || p.demo) ? `<div class="links">${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener">Code</a>` : ''}${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo</a>` : ''}</div>` : ''}
      </div>
      ${chips(p.tech)}
    </li>`).join('');
}

function renderSkills() {
  $('skillsGrid').innerHTML = Object.entries(SKILLS).map(([g, items]) => `
    <div class="skill-group"><h3>${esc(g)}</h3><ul>${items.map(([n, core]) => `<li${core ? ' class="core"' : ''}>${esc(n)}</li>`).join('')}</ul></div>`).join('');
}

function renderCourses() {
  $('courseGrid').innerHTML = Object.entries(COURSEWORK).map(([g, items]) => `
    <div class="course-group"><h4>${esc(g)}</h4><ul>${items.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></div>`).join('');
}

/* ---------- Interactions ---------- */
function setupTheme() {
  const root = document.documentElement, btn = $('themeToggle');
  const sync = () => {
    btn.setAttribute('aria-label', `Switch to ${root.dataset.theme === 'dark' ? 'light' : 'dark'} theme`);
    document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === 'dark' ? '#0d1626' : '#f3f5f8';
  };
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    sync();
  });
  sync();
}

function setupMenu() {
  const btn = $('menuToggle'), list = $('navLinks');
  const set = (open) => { list.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
  btn.addEventListener('click', () => set(!list.classList.contains('open')));
  list.addEventListener('click', (e) => { if (e.target.tagName === 'A') set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

function setupCopy() {
  const btn = $('copyEmail'), status = $('copyStatus');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('moody.dewidar@gmail.com');
      status.textContent = 'Email copied';
    } catch (e) {
      status.textContent = 'Copy failed. Select the address instead.';
    }
    setTimeout(() => { status.textContent = ''; }, 2500);
  });
}

buildChart();
renderWork();
renderSkills();
renderCourses();
setupTheme();
setupMenu();
setupCopy();
$('year').textContent = new Date().getFullYear();
