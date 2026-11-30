/* =========================================================
   EDIT YOUR CONTENT HERE
   To add a project: copy one { ... } block into PROJECTS,
   fill it in, save, commit. Leave demo: '' if there's no live demo.
   ========================================================= */

const PROJECTS = [
  {
    title: 'Hospital Management System',
    description: 'Team project in ANSI C. I built the Patient module: appointment booking, payments and complaint management.',
    tech: ['C', 'Team project'],
    repo: '',
    demo: ''
  },
  {
    title: 'FixIT AI Chatbot',
    description: 'Support chatbot on Botpress combining rule-based knowledge representation with OpenAI integration.',
    tech: ['Botpress', 'OpenAI', 'AI'],
    repo: '',
    demo: ''
  },
  {
    title: 'Custom TradingView Indicators',
    description: 'Trading indicators written in Pine Script v6, plus an open-source indicator ported to FXReplay\'s JavaScript scripting environment.',
    tech: ['Pine Script', 'JavaScript', 'Trading'],
    repo: '',
    demo: ''
  },
  {
    title: 'Assembly Shape Generator',
    description: 'Team project: a shape generator written in NASM x86-64 assembly, with a comparative technical report.',
    tech: ['x86-64 Assembly', 'NASM'],
    repo: '',
    demo: ''
  },
  {
    title: 'Personal Portfolio Website',
    description: 'This site. Responsive, dark/light themed and framework-free, hosted on GitHub Pages.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/moody-rohy/moody-rohy.github.io',
    demo: 'https://moody-rohy.github.io'
  },
];

/* Shown when PROJECTS is empty, or alongside it as "in progress" cards */
const IN_PROGRESS = [
  {
    title: 'Trading tools & market data',
    description: 'Scripts for pulling, cleaning and analysing market data to test trading ideas. Being tidied up for GitHub.',
    tech: ['Python', 'Data analysis']
  },
  {
    title: 'Java OOP applications',
    description: 'Object-oriented Java projects from my current semester, built around clean class design.',
    tech: ['Java', 'OOP']
  },
  {
    title: 'C programming projects',
    description: 'Console programs in C from my programming modules, being cleaned up for GitHub.',
    tech: ['C']
  }
];

const SKILLS = {
  'Languages': ['C', 'Python', 'Java', 'SQL', 'x86-64 Assembly', 'Pine Script', 'HTML', 'CSS', 'JavaScript'],
  'Concepts': ['OOP', 'Data analysis', 'Databases & data modelling', 'Systems analysis & design (UML)', 'Software development methods', 'AI fundamentals'],
  'Systems & networking': ['Linux', 'System administration', 'Computer networking', 'Operating systems'],
  'Business systems & tools': ['SAP S/4HANA (MM)', 'Integrated business processes', 'Git', 'GitHub', 'Botpress', 'TradingView']
};

const COURSEWORK = {
  'Programming': ['Introduction to C Programming', 'Programming with Python', 'Object Oriented Development with Java', 'Programming for Data Analysis'],
  'Systems & Networks': ['Introduction to Networking', 'System and Network Administration', 'System Software and Computing Concepts', 'Integrated Computer Systems'],
  'Software Engineering & Data': ['Systems Analysis and Design', 'System Development Methods', 'Introduction to Databases'],
  'AI & Maths': ['Introduction to Artificial Intelligence', 'Mathematical Concepts for Computing'],
  'Business & ERP': ['Integrated Business Processes with SAP ERP System', 'Innovation Process', 'Digital Thinking and Innovation', 'Fundamentals of Entrepreneurship']
};

/* ========================================================= */

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tags = (list) => `<div class="tags">${list.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`;
const folderIcon = '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';

function renderSkills() {
  document.getElementById('skillsGrid').innerHTML = Object.entries(SKILLS)
    .map(([group, items]) => `<article class="card"><h3>${esc(group)}</h3>${tags(items)}</article>`)
    .join('');
}

function renderProjects() {
  const real = PROJECTS.map((p) => `
    <article class="card project">
      <div class="project__top">${folderIcon}
        <div class="project__links">
          ${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} source code on GitHub">Code</a>` : ''}
          ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} live demo">Live</a>` : ''}
        </div>
      </div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      ${tags(p.tech)}
    </article>`);

  const soon = (PROJECTS.length < 4 ? IN_PROGRESS.slice(0, 4 - PROJECTS.length) : []).map((p) => `
    <article class="card project project--soon">
      <div class="project__top">${folderIcon}<span class="badge-soon">Currently building</span></div>
      <h3>${esc(p.title)}</h3>
      <p>${esc(p.description)}</p>
      ${tags(p.tech)}
    </article>`);

  document.getElementById('projectsGrid').innerHTML = [...real, ...soon].join('');
}

function renderCourses() {
  document.getElementById('courseGrid').innerHTML = Object.entries(COURSEWORK)
    .map(([group, items]) => `<article class="card"><h3>${esc(group)}</h3><ul class="course-list">${items.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></article>`)
    .join('');
}

function setupTheme() {
  const btn = document.getElementById('themeToggle');
  const root = document.documentElement;
  const sync = () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    btn.setAttribute('aria-label', `Switch to ${next} theme`);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', root.dataset.theme === 'dark' ? '#0b0f17' : '#f7f8fb');
  };
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    sync();
  });
  sync();
}

function setupMenu() {
  const btn = document.getElementById('menuToggle');
  const links = document.getElementById('navLinks');
  const set = (open) => {
    links.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  btn.addEventListener('click', () => set(!links.classList.contains('is-open')));
  links.addEventListener('click', (e) => { if (e.target.tagName === 'A') set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

function setupReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}

renderSkills();
renderProjects();
renderCourses();
setupTheme();
setupMenu();
setupReveal();
document.getElementById('year').textContent = new Date().getFullYear();
