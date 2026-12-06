/* =========================================================
   EDIT YOUR CONTENT HERE
   To add a project: copy one { ... } block into PROJECTS,
   fill it in, save, commit. Leave demo: '' if there's no live demo.
   category is one of: web, ai, systems, business (used by the filter buttons)
   ========================================================= */

const PROJECTS = [
  {
    title: 'OrderBot',
    category: 'web',
    description: 'Solo product: a chat ordering bot for Malaysian food shops. Customers order on Telegram in English or Bahasa Melayu, and owners see every order live on a web dashboard, move it to Preparing or Ready, and the customer is messaged automatically. Multi-tenant, so one deployment serves many shops, with 40+ automated tests.',
    tech: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Telegram Bot API', 'Playwright'],
    featured: true,
    repo: 'https://github.com/moody-rohy/orderbot',
    demo: 'https://orderbot-phi.vercel.app'
  },
  {
    title: 'SlideCram',
    category: 'ai',
    description: 'Solo AI web app that turns lecture slide PDFs into exam-ready flashcards using RAG over pgvector embeddings, with every card linked to its source slide. Includes spaced-repetition study modes, offline support and exports to Anki and Quizlet.',
    tech: ['Next.js', 'TypeScript', 'Gemini API', 'RAG', 'pgvector'],
    featured: true,
    repo: 'https://github.com/moody-rohy/slidecram',
    demo: 'https://slidecram.vercel.app'
  },
  {
    title: 'Barbershop Booking Website',
    category: 'web',
    description: 'Solo project: online booking and an owner admin panel for small appointment businesses. Customers pick a service, barber and time; owners manage schedules, walk-ins, closures and stats. The database itself blocks double bookings with a PostgreSQL exclusion constraint.',
    tech: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Tailwind CSS'],
    featured: true,
    repo: '',
    demo: 'https://barbershop-booking-sand.vercel.app'
  },
  {
    title: 'Hospital Management System',
    category: 'systems',
    description: 'Team project in ANSI C. I built the Patient module: appointment booking, payments and complaint management.',
    tech: ['C', 'ANSI C', 'Team project'],
    featured: true,
    repo: '',
    demo: ''
  },
  {
    title: 'FixIT AI Chatbot',
    category: 'ai',
    description: 'Support chatbot on Botpress combining rule-based knowledge representation with OpenAI integration.',
    tech: ['Botpress', 'OpenAI', 'AI'],
    featured: true,
    repo: '',
    demo: ''
  },
  {
    title: 'Assembly Shape Generator',
    category: 'systems',
    description: 'Team project: a shape generator written in NASM x86-64 assembly, plus the comparative report I wrote for it.',
    tech: ['x86-64 Assembly', 'NASM'],
    repo: '',
    demo: ''
  },
  {
    title: 'SAP S/4HANA Procurement Cases',
    category: 'business',
    description: 'Ran Materials Management procurement processes in SAP S/4HANA for the Global Bike case company, from quotations to purchase orders.',
    tech: ['SAP S/4HANA', 'ERP', 'Materials Management'],
    repo: '',
    demo: ''
  },
  {
    title: 'Systems Analysis & Design Case Study',
    category: 'business',
    description: 'Requirements analysis and system models for a retail business scenario.',
    tech: ['UML', 'Requirements analysis'],
    repo: '',
    demo: ''
  },
  {
    title: 'Personal Portfolio Website',
    category: 'web',
    description: 'This site. Responsive, dark/light themed and built without frameworks, hosted on GitHub Pages.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/moody-rohy/moody-rohy.github.io',
    demo: 'https://moody-rohy.github.io'
  },
];

const SKILLS = {
  'Languages': ['C', 'Python', 'Java', 'TypeScript', 'SQL', 'x86-64 Assembly', 'HTML', 'CSS', 'JavaScript'],
  'Computer science': ['Object-oriented programming', 'Data analysis', 'Databases & data modelling', 'Systems analysis & design (UML)', 'Software development methods', 'Artificial intelligence'],
  'Systems & networking': ['Linux', 'System administration', 'Computer networking', 'Operating systems'],
  'Tools & platforms': ['Git', 'GitHub', 'Next.js', 'React', 'Supabase', 'Vercel', 'Vitest', 'Playwright', 'SAP S/4HANA', 'Botpress', 'VS Code', 'PyCharm', 'Cisco Packet Tracer', 'VirtualBox']
};

const CURRENT_COURSES = ['Object Oriented Development with Java', 'Programming for Data Analysis', 'System and Network Administration', 'System Development Methods', 'Integrated Business Processes with SAP ERP', 'Innovation Process'];

/* lines typed into the terminal in the hero: ['$ ', command] or ['', output] */
const TERMINAL = [
  ['$ ', 'whoami'],
  ['', 'Mohamed Dewidar, BSc Computer Science @ APU (2028)'],
  ['$ ', 'cat skills.txt'],
  ['', 'C  Python  Java  TypeScript  SQL  x86-64 asm'],
  ['$ ', 'ls projects/'],
  ['', 'orderbot/  slidecram/  booking-site/  hospital-system/'],
  ['', 'fixit-chatbot/  shape-gen-asm/  sap-procurement/'],
  ['$ ', 'echo $STATUS'],
  ['', 'Open to internships & freelance work']
];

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
  document.getElementById('projectsGrid').innerHTML = PROJECTS.map((p) => `
    <article class="card project${p.featured ? ' project--featured' : ''}" data-index="${PROJECTS.indexOf(p)}" data-category="${esc(p.category || '')}" data-tech="${esc(p.tech.join('|').toLowerCase())}" tabindex="0" role="button" aria-label="${esc(p.title)}: open details">
      <div class="project__top">${folderIcon}
        <div class="project__links">
          ${p.repo ? `<a href="${esc(p.repo)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} source code on GitHub">Code</a>` : ''}
          ${p.demo ? `<a href="${esc(p.demo)}" target="_blank" rel="noopener" aria-label="${esc(p.title)} live site">Live</a>` : ''}
        </div>
      </div>
      <h3>${esc(p.title)}</h3>
      <p class="project__desc">${esc(p.description)}</p>
      ${tags(p.tech)}
      <span class="project__more">View details</span>
    </article>`).join('');
}

function renderTerminal() {
  const el = document.getElementById('terminal');
  const line = ([prompt, text]) => (prompt ? `<span class="t-prompt">${esc(prompt)}</span><span class="t-cmd">${esc(text)}</span>` : `<span class="t-out">${esc(text)}</span>`);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { el.innerHTML = TERMINAL.map(line).join('\n'); setTimeout(() => document.dispatchEvent(new CustomEvent('intro-done')), 0); return; }
  const done = []; let i = 0;
  const caret = '<span class="t-caret"></span>';
  const next = () => {
    if (i >= TERMINAL.length) { el.innerHTML = done.join('\n'); document.dispatchEvent(new CustomEvent('intro-done')); return; }
    const l = TERMINAL[i++];
    if (!l[0]) { done.push(line(l)); el.innerHTML = done.join('\n'); setTimeout(next, 160); return; }
    let k = 0;
    const type = () => {
      k++;
      el.innerHTML = [...done, `<span class="t-prompt">${esc(l[0])}</span><span class="t-cmd">${esc(l[1].slice(0, k))}</span>${caret}`].join('\n');
      if (k < l[1].length) setTimeout(type, 45); else { done.push(line(l)); setTimeout(next, 260); }
    };
    type();
  };
  setTimeout(next, 500);
}

function renderCourses() {
  document.getElementById('currentCourses').innerHTML = CURRENT_COURSES.map((c) => `<span class="tag">${esc(c)}</span>`).join('');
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
renderTerminal();
setupTheme();
setupMenu();
setupReveal();
document.getElementById('year').textContent = new Date().getFullYear();
