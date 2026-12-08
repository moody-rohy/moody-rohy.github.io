/* =========================================================
   Interactive layer: terminal, command palette, hero network,
   project filters + details, skill links, counters, progress bar.
   Content comes from script.js (PROJECTS, SKILLS, COURSEWORK...).
   ========================================================= */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const EMAIL = 'moody.dewidar@gmail.com';
  const LINKS = {
    github: 'https://github.com/moody-rohy',
    linkedin: 'https://www.linkedin.com/in/mohammed-dewidar-913038414',
    cv: 'assets/resume.pdf'
  };
  const slug = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  /* short names used by the terminal ("open slidecram"); falls back to a slug of the title */
  const SHORT = { 'OrderBot': 'orderbot', 'SlideCram': 'slidecram', 'Barbershop Booking Website': 'booking-site', 'Hospital Management System': 'hospital-system', 'FixIT AI Chatbot': 'fixit-chatbot', 'Assembly Shape Generator': 'shape-gen-asm', 'SAP S/4HANA Procurement Cases': 'sap-procurement', 'Systems Analysis & Design Case Study': 'sad-case-study', 'Personal Portfolio Website': 'portfolio' };
  const shortName = (p) => SHORT[p.title] || slug(p.title);

  /* ---------- Toast ---------- */
  const toast = (msg) => {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('is-on'), 2200);
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('Email copied: ' + EMAIL); }
    catch (e) { toast(EMAIL); }
  };
  const toggleTheme = () => $('#themeToggle').click();
  const replayIntro = () => { try { sessionStorage.removeItem('introSeen'); } catch (e) {} location.reload(); };
  const go = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  /* ---------- Project details modal ---------- */
  const modal = $('#projectModal');
  let lastFocus = null;
  function openProject(i) {
    const p = PROJECTS[i];
    if (!p) return;
    lastFocus = document.activeElement;
    $('#modalTitle').textContent = p.title;
    $('#modalDesc').textContent = p.description;
    $('#modalTags').innerHTML = p.tech.map((t) => `<span class="tag">${esc(t)}</span>`).join('');
    const links = [];
    if (p.demo) links.push(`<a class="btn btn--primary" href="${esc(p.demo)}" target="_blank" rel="noopener">Open live site</a>`);
    if (p.repo) links.push(`<a class="btn btn--ghost" href="${esc(p.repo)}" target="_blank" rel="noopener">View code</a>`);
    if (!links.length) links.push('<p class="muted modal__note">University project. Code available on request.</p>');
    $('#modalLinks').innerHTML = links.join('');
    $('#modalKind').textContent = { web: 'Web app', ai: 'AI', systems: 'Systems & low-level', business: 'Business & ERP' }[p.category] || 'Project';
    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('is-open'));
    document.body.classList.add('no-scroll');
    $('#modalClose').focus();
  }
  function closeProject() {
    modal.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    setTimeout(() => { modal.hidden = true; }, reduced ? 0 : 200);
    if (lastFocus) lastFocus.focus();
  }
  $('#modalClose').addEventListener('click', closeProject);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeProject(); });
  modal.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeProject();
    if (e.key === 'Tab') { // keep focus inside
      const f = $$('a, button', modal);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  const grid = $('#projectsGrid');
  grid.addEventListener('click', (e) => {
    if (e.target.closest('a')) return; // Code/Live links work as normal
    const card = e.target.closest('.project');
    if (card) openProject(+card.dataset.index);
  });
  grid.addEventListener('keydown', (e) => {
    const card = e.target.closest('.project');
    if (card && e.target === card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openProject(+card.dataset.index); }
  });

  /* ---------- Project filters ---------- */
  const FILTERS = [['all', 'All'], ['web', 'Web apps'], ['ai', 'AI'], ['systems', 'Systems & low-level'], ['business', 'Business & ERP']];
  const bar = $('#projectFilters');
  const status = $('#filterStatus');
  bar.innerHTML = FILTERS.map(([k, label]) => {
    const n = k === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.category === k).length;
    return `<button type="button" class="filter" data-filter="${k}" aria-pressed="${k === 'all'}">${label}<span class="filter__n">${n}</span></button>`;
  }).join('');
  function applyFilter({ category = 'all', tech = '' } = {}) {
    let shown = 0;
    $$('.project', grid).forEach((c) => {
      const ok = tech ? c.dataset.tech.split('|').includes(tech.toLowerCase()) : (category === 'all' || c.dataset.category === category);
      c.classList.toggle('is-hidden', !ok);
      if (ok) shown++;
    });
    $$('.filter', bar).forEach((b) => b.setAttribute('aria-pressed', String(!tech && b.dataset.filter === category)));
    status.innerHTML = tech
      ? `Showing ${shown} project${shown === 1 ? '' : 's'} using <strong>${esc(tech)}</strong> <button type="button" class="linkish" id="clearTech">Show all</button>`
      : '';
    const clear = $('#clearTech');
    if (clear) clear.addEventListener('click', () => applyFilter());
  }
  bar.addEventListener('click', (e) => {
    const b = e.target.closest('.filter');
    if (b) applyFilter({ category: b.dataset.filter });
  });

  /* ---------- Skills link to projects ---------- */
  const techUse = {};
  PROJECTS.forEach((p) => p.tech.forEach((t) => { const k = t.toLowerCase(); techUse[k] = (techUse[k] || 0) + 1; }));
  $$('#skillsGrid .tag').forEach((tag) => {
    const name = tag.textContent.trim();
    const n = techUse[name.toLowerCase()];
    if (!n) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tag tag--link';
    btn.innerHTML = `${esc(name)}<span class="tag__n" aria-label="${n} projects">${n}</span>`;
    btn.title = `See ${n} project${n === 1 ? '' : 's'} built with ${name}`;
    btn.addEventListener('click', () => { applyFilter({ tech: name }); go('projects'); });
    tag.replaceWith(btn);
  });
  const hint = document.createElement('p');
  hint.className = 'skills__hint';
  hint.textContent = 'Highlighted skills are used in my projects. Click one to see where.';
  $('#skillsGrid').before(hint);

  /* ---------- Card spotlight + tilt ---------- */
  if (finePointer && !reduced) {
    const onMove = (e) => {
      const card = e.target.closest('.project, .cert');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px');
      card.style.setProperty('--my', y + 'px');
      const rx = ((y / r.height) - 0.5) * -6, ry = ((x / r.width) - 0.5) * 6;
      card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
    };
    const onLeave = (e) => {
      const card = e.target.closest('.project, .cert');
      if (card && !card.contains(e.relatedTarget)) card.style.transform = '';
    };
    [grid, $('.certs')].forEach((g) => { if (!g) return; g.addEventListener('pointermove', onMove); g.addEventListener('pointerout', onLeave); });
  }

  /* ---------- Hero network background ---------- */
  (function network() {
    const canvas = $('#heroCanvas');
    if (!canvas || reduced) return;
    const ctx = canvas.getContext('2d');
    const hero = canvas.parentElement;
    let w, h, dpr, pts = [], mouse = { x: -9999, y: -9999 }, running = true, raf;
    const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#a78bfa';
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (w * h) / 14000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    }
    function hexToRgb(c) {
      const m = c.replace('#', '').match(/.{2}/g);
      return m ? m.map((v) => parseInt(v, 16)).join(',') : '167,139,250';
    }
    function frame() {
      if (!running) return;
      const rgb = hexToRgb(accent());
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 140) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; } // gently push away from cursor
      }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) { ctx.strokeStyle = `rgba(${rgb},${(1 - d / 120) * .22})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 180) { ctx.strokeStyle = `rgba(${rgb},${(1 - md / 180) * .45})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
        ctx.fillStyle = `rgba(${rgb},.55)`;
        ctx.beginPath(); ctx.arc(a.x, a.y, 1.6, 0, Math.PI * 2); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([en]) => {
      running = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) frame();
    }).observe(hero);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
  })();

  /* ---------- Counters ---------- */
  $$('[data-count]').forEach((el) => {
    const end = +el.dataset.count;
    if (reduced) return;
    el.textContent = '0';
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now(), dur = 900;
      const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: .6 }).observe(el);
  });

  /* ---------- Scroll progress + active nav ---------- */
  const prog = $('#scrollProgress');
  const navLinks = $$('#navLinks a');
  const sections = navLinks.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let current = '';
    for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * .35) current = s.id;
    navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Command palette (Ctrl/Cmd + K) ---------- */
  const pal = $('#palette'), palInput = $('#paletteInput'), palList = $('#paletteList');
  const ACTIONS = [
    ...['about', 'skills', 'projects', 'education', 'certifications', 'contact'].map((id) => ({ group: 'Go to', label: id[0].toUpperCase() + id.slice(1), run: () => go(id) })),
    ...PROJECTS.map((p, i) => ({ group: 'Projects', label: p.title, hint: p.tech.slice(0, 3).join(', '), run: () => { go('projects'); setTimeout(() => openProject(i), reduced ? 0 : 450); } })),
    { group: 'Actions', label: 'Download CV (PDF)', run: () => { location.href = LINKS.cv; } },
    { group: 'Actions', label: 'Copy email address', run: copyEmail },
    { group: 'Actions', label: 'Switch light / dark theme', run: toggleTheme },
    { group: 'Actions', label: 'Replay intro animation', run: () => replayIntro() },
    { group: 'Actions', label: 'Open GitHub profile', run: () => open(LINKS.github, '_blank', 'noopener') },
    { group: 'Actions', label: 'Open LinkedIn', run: () => open(LINKS.linkedin, '_blank', 'noopener') },
    { group: 'Actions', label: 'Use the terminal', run: () => { go('top'); setTimeout(() => $('#termInput') && $('#termInput').focus(), reduced ? 0 : 400); } }
  ];
  let palItems = [], palSel = 0;
  function renderPalette() {
    const q = palInput.value.trim().toLowerCase();
    palItems = ACTIONS.filter((a) => !q || (a.label + ' ' + a.group + ' ' + (a.hint || '')).toLowerCase().includes(q));
    palSel = Math.min(palSel, Math.max(0, palItems.length - 1));
    let lastGroup = '';
    palList.innerHTML = palItems.length ? palItems.map((a, i) => {
      const head = a.group !== lastGroup ? `<li class="palette__group" role="presentation">${esc(a.group)}</li>` : '';
      lastGroup = a.group;
      return `${head}<li role="option" id="pal-${i}" class="palette__item${i === palSel ? ' is-sel' : ''}" aria-selected="${i === palSel}" data-i="${i}"><span>${esc(a.label)}</span>${a.hint ? `<small>${esc(a.hint)}</small>` : ''}</li>`;
    }).join('') : '<li class="palette__empty">No matches. Try "projects" or "cv".</li>';
    palInput.setAttribute('aria-activedescendant', palItems.length ? `pal-${palSel}` : '');
    const sel = $('.is-sel', palList); if (sel) sel.scrollIntoView({ block: 'nearest' });
  }
  function openPalette() {
    pal.hidden = false; palInput.value = ''; palSel = 0; renderPalette();
    requestAnimationFrame(() => pal.classList.add('is-open'));
    document.body.classList.add('no-scroll');
    palInput.focus();
  }
  function closePalette() { pal.classList.remove('is-open'); document.body.classList.remove('no-scroll'); setTimeout(() => { pal.hidden = true; }, reduced ? 0 : 150); }
  function runPalette(i) { const a = palItems[i]; if (!a) return; closePalette(); a.run(); }
  palInput.addEventListener('input', () => { palSel = 0; renderPalette(); });
  palInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel = (palSel + 1) % Math.max(1, palItems.length); renderPalette(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = (palSel - 1 + palItems.length) % Math.max(1, palItems.length); renderPalette(); }
    else if (e.key === 'Enter') { e.preventDefault(); runPalette(palSel); }
    else if (e.key === 'Escape') closePalette();
  });
  palList.addEventListener('click', (e) => { const li = e.target.closest('.palette__item'); if (li) runPalette(+li.dataset.i); });
  pal.addEventListener('click', (e) => { if (e.target === pal) closePalette(); });
  $('#paletteBtn').addEventListener('click', openPalette);
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
  $$('.kbd-mod').forEach((k) => { k.textContent = isMac ? '⌘' : 'Ctrl'; });
  addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPalette() : closePalette(); }
    else if (e.key === '/' && !/input|textarea/i.test(document.activeElement.tagName) && pal.hidden) { e.preventDefault(); openPalette(); }
  });


  /* ---------- Name decode ---------- */
  (function decode() {
    const el = $('#heroName');
    if (!el || reduced) return;
    const target = el.dataset.text, glyphs = '!<>-_\\/[]{}=+*^?#01ABCDEF';
    let frame = 0;
    const total = 38;
    const tick = () => {
      frame++;
      el.textContent = target.split('').map((ch, i) => {
        if (ch === ' ') return ' ';
        return frame > (i / target.length) * total * .8 + 6 ? ch : glyphs[(Math.random() * glyphs.length) | 0];
      }).join('');
      if (frame < total) requestAnimationFrame(tick); else el.textContent = target;
    };
    requestAnimationFrame(tick);
    setTimeout(() => { frame = total; el.textContent = target; }, 2000); // never leave it scrambled (e.g. background tab)
  })();

  /* ---------- Rotating role ---------- */
  (function roles() {
    const el = $('#roleWord');
    if (!el || reduced) return;
    const words = ['full-stack web apps', 'AI tools', 'Telegram bots', 'systems in C', 'x86-64 assembly', 'things people use'];
    let w = 0, i = words[0].length, deleting = true;
    const step = () => {
      const word = words[w];
      if (deleting) {
        i--; el.textContent = word.slice(0, i);
        if (i === 0) { deleting = false; w = (w + 1) % words.length; }
        setTimeout(step, 35);
      } else {
        const nw = words[w]; i++; el.textContent = nw.slice(0, i);
        if (i === nw.length) { deleting = true; setTimeout(step, 1900); } else setTimeout(step, 70);
      }
    };
    setTimeout(step, 2600);
  })();

  /* ---------- Theme switch: circular reveal ---------- */
  (function themeReveal() {
    const btn = $('#themeToggle');
    if (!document.startViewTransition || reduced) return;
    btn.addEventListener('click', (e) => {
      if (btn._busy) return; // second, synthetic call inside the transition
      e.stopImmediatePropagation();
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const t = document.startViewTransition(() => { btn._busy = true; btn.click(); btn._busy = false; });
      t.ready.then(() => document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 550, easing: 'cubic-bezier(.2,.7,.2,1)', pseudoElement: '::view-transition-new(root)' }
      ));
    }, true);
  })();

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !reduced) {
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px, ${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- Matrix rain easter egg ---------- */
  function matrix(ms = 6000) {
    if (reduced || $('.matrix')) return;
    const hero = $('.hero');
    const c = document.createElement('canvas');
    c.className = 'matrix'; c.setAttribute('aria-hidden', 'true');
    hero.prepend(c);
    const ctx = c.getContext('2d');
    const w = c.width = hero.clientWidth, h = c.height = hero.clientHeight;
    const fs = 16, cols = Math.ceil(w / fs), drops = Array(cols).fill(0).map(() => Math.random() * -40);
    const chars = 'アカサタナハマヤラワ01<>{}[]$#MOODY';
    let raf;
    const draw = () => {
      ctx.fillStyle = 'rgba(10,14,20,.16)'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#a78bfa'; ctx.font = fs + 'px JetBrains Mono, monospace';
      drops.forEach((d, i) => {
        ctx.fillText(chars[(Math.random() * chars.length) | 0], i * fs, d * fs);
        drops[i] = d * fs > h && Math.random() > .97 ? 0 : d + 1;
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    setTimeout(() => { c.classList.add('is-out'); setTimeout(() => { cancelAnimationFrame(raf); c.remove(); }, 700); }, ms);
  }
  const konami = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let kPos = 0;
  addEventListener('keydown', (e) => {
    kPos = e.key.toLowerCase() === konami[kPos].toLowerCase() ? kPos + 1 : (e.key === konami[0] ? 1 : 0);
    if (kPos === konami.length) { kPos = 0; matrix(); toast('Cheat code accepted. Welcome to the matrix.'); }
  });

  /* shared with mascot.js */
  window.portfolio = { openProject, go, copyEmail, applyFilter, toggleTheme, replayIntro: () => replayIntro() };

  /* ---------- Interactive terminal ---------- */
  const term = $('#terminal');
  const box = $('.terminal');
  const history = []; let hIdx = 0;
  const projectSlugs = PROJECTS.map(shortName);
  const COMMANDS = {
    help: () => [
      'Available commands:',
      '  about        who I am',
      '  projects     list my projects',
      '  open <name>  details for a project, e.g. open slidecram',
      '  skills       languages and tools',
      '  education    degree and current modules',
      '  certs        certifications',
      '  contact      how to reach me',
      '  cv           download my CV',
      '  intro        replay the opening animation',
      '  github       open my GitHub',
      '  theme        switch light / dark',
      '  clear        clear the screen',
      'Tip: Tab completes, ↑ ↓ browse history, Ctrl+K opens the command palette.'
    ],
    about: () => ['Mohamed Dewidar (Moody), Computer Science @ APU, graduating 2028.', 'I build full-stack web apps, AI tools and low-level systems in C and assembly.', 'Open to internships and freelance work in Kuala Lumpur.'],
    whoami: () => COMMANDS.about(),
    projects: () => [...PROJECTS.map((p) => `  ${shortName(p).padEnd(17)}${p.tech[0]}`), 'Type "open <name>" for details, e.g. open orderbot'],
    ls: () => COMMANDS.projects(),
    open: (arg) => {
      if (!arg) return ['Usage: open <name>. Try: open orderbot'];
      const i = projectSlugs.findIndex((s) => s.startsWith(slug(arg)) || s.includes(slug(arg)));
      if (i < 0) return [`No project matches "${arg}". Type "projects" to list them.`];
      setTimeout(() => openProject(i), 150);
      return [`Opening ${PROJECTS[i].title}…`];
    },
    skills: () => Object.entries(SKILLS).map(([g, items]) => `${g}: ${items.join(', ')}`),
    education: () => ['BSc (Hons) Computer Science, Asia Pacific University, 2025 to 2028', 'This semester: ' + CURRENT_COURSES.join(', ')],
    certs: () => [...$$('.cert h3').map((h) => '  ✓ ' + h.textContent), 'Scroll to Certifications to verify each badge.'],
    contact: () => [`Email:    ${EMAIL}`, `LinkedIn: ${LINKS.linkedin}`, `GitHub:   ${LINKS.github}`, 'Type "email" to copy my address.'],
    email: () => { copyEmail(); return ['Copied ' + EMAIL + ' to your clipboard.']; },
    cv: () => { setTimeout(() => { location.href = LINKS.cv; }, 300); return ['Downloading resume.pdf…']; },
    resume: () => COMMANDS.cv(),
    github: () => { open(LINKS.github, '_blank', 'noopener'); return ['Opening github.com/moody-rohy…']; },
    linkedin: () => { open(LINKS.linkedin, '_blank', 'noopener'); return ['Opening LinkedIn…']; },
    theme: () => { toggleTheme(); return ['Theme switched to ' + document.documentElement.dataset.theme + '.']; },
    date: () => [new Date().toString()],
    echo: (arg) => [arg || ''],
    sudo: (arg) => (/hire/.test(arg || '') ? ['[sudo] password for recruiter: ********', 'Access granted. Starting interview…', `Just email me at ${EMAIL} :)`] : ['Nice try. This incident will be reported.']),
    'hire-me': () => COMMANDS.sudo('hire'),
    exit: () => ['There is no escape. Try "contact" instead.'],
    intro: () => { setTimeout(replayIntro, 300); return ['Replaying the intro…']; },
    matrix: () => { if (reduced) return ['The matrix is resting (reduced motion is on).']; matrix(); return ['Wake up, recruiter…', 'Follow the white rabbit: type "contact".']; },
    rm: () => ['Permission denied. My projects are staying right here.'],
    clear: () => { term.innerHTML = ''; return null; }
  };
  const names = Object.keys(COMMANDS);

  function print(lines, cls = 't-out') {
    if (!lines) return;
    const frag = lines.map((l) => `<span class="${cls}">${esc(l)}</span>`).join('\n');
    term.insertAdjacentHTML('beforeend', (term.textContent ? '\n' : '') + frag);
  }
  function run(raw) {
    const input = raw.trim();
    term.insertAdjacentHTML('beforeend', (term.textContent ? '\n' : '') + `<span class="t-prompt">$ </span><span class="t-cmd">${esc(input)}</span>`);
    if (!input) return;
    history.push(input); hIdx = history.length;
    const [cmd, ...rest] = input.split(/\s+/);
    const fn = COMMANDS[cmd.toLowerCase()];
    print(fn ? fn(rest.join(' ')) : [`command not found: ${cmd}. Type "help".`], fn ? 't-out' : 't-err');
  }
  function mountPrompt() {
    const row = document.createElement('div');
    row.className = 'terminal__input';
    row.innerHTML = '<label for="termInput" class="t-prompt">$</label><input id="termInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="type help and press Enter" aria-label="Terminal: type a command such as help">';
    box.appendChild(row);
    const inp = $('#termInput');
    const body = $('.terminal__body');
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { run(inp.value); inp.value = ''; inp.placeholder = ''; body.scrollTop = body.scrollHeight; }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) inp.value = history[--hIdx]; }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); inp.value = history[hIdx] || ''; }
      else if (e.key === 'Tab') {
        e.preventDefault();
        const [c, ...a] = inp.value.split(' ');
        if (a.length && c === 'open') { const m = projectSlugs.filter((s) => s.startsWith(a.join(' '))); if (m.length === 1) inp.value = 'open ' + m[0]; else if (m.length) print([m.join('  ')]); }
        else { const m = names.filter((n) => n.startsWith(c)); if (m.length === 1) inp.value = m[0] + ' '; else if (m.length) print([m.join('  ')]); }
        body.scrollTop = body.scrollHeight;
      } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); term.innerHTML = ''; }
    });
    box.addEventListener('click', (e) => { if (!e.target.closest('a')) inp.focus({ preventScroll: true }); });
    box.removeAttribute('aria-hidden');
    box.classList.add('is-live');
  }
  document.addEventListener('intro-done', () => {
    print(['', 'This terminal works. Type "help" to explore.'], 't-hint');
    mountPrompt();
  }, { once: true });
})();
