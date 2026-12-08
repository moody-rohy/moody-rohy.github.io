/* Peeking avatar ("Moody bot"): peeks from behind the terminal, then from the screen edge; says "Feeling lost? Click me!" on hover, and opens a search assistant
   that answers questions about the portfolio from the site's own content. */
(() => {
  const P = window.portfolio || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Mini Moody: a tiny pixel-art me that floats beside you ----------
     16x22 sprite, one letter per pixel ('.' = empty), drawn to a canvas and scaled up crisp. */
  const PAL = { H: '#24160f', h: '#4a2f20', S: '#f2c29b', s: '#dfa17a', W: '#ffffff', E: '#1b1428', M: '#a4483c', B: '#17131f', b: '#332b45', D: '#ece8f7', P: '#262236', K: '#f4f2fa', k: '#a8a2c0' };
  const BASE = [
    '.....HHHHHH.....', '...HHhHHHHhHH...', '..HHHHHhHHHHHH..', '.HHhHHHHHHHHhHH.',
    '.HHHHSSSSSSHHHH.', '.HHHSSSSSSSSHHH.', 'HHhSSWESSSWESSHH', 'HHHSSWESSSWESHHH',
    'HHHSsSSSSSSSsSHH', 'HhHHSSSSMMSSSHhH', 'HHH.HSSSSSSH.HHH', 'HhH.BBBSSBBB.HhH',
    '.HHBBBBDBDBBBBH.', '.HBBbBBDBDBBbBBH', '..BBbBBBBBBBbBB.', '..SBbBBBBBBBbBS.',
    '..SBBBBBBBBBBBS.', '...BBBBBBBBBBB..', '....PPPP..PPPP..', '....PPPP..PPPP..',
    '...KKKKk..KKKKk.', '................'];
  const edit = (rows, fixes) => { const r = rows.slice(); fixes.forEach(([y, x, c]) => { r[y] = r[y].slice(0, x) + c + r[y].slice(x + 1); }); return r; };
  const FRAMES = {
    idle: BASE,
    blink: edit(BASE, [[6, 5, 'S'], [6, 6, 'S'], [6, 10, 'S'], [6, 11, 'S'], [7, 5, 'E'], [7, 6, 'E'], [7, 10, 'E'], [7, 11, 'E']]),
    wave: edit(BASE, [[15, 14, '.'], [16, 14, '.'], [12, 15, 'S'], [11, 15, 'S'], [10, 15, 'S']]),
    happy: edit(BASE, [[9, 7, 'M'], [9, 10, 'M'], [10, 8, 'M'], [10, 9, 'M'], [9, 8, 'S'], [9, 9, 'S']])
  };
  const SCALE = () => (innerWidth < 700 ? 2.5 : 3);
  const GW = 18, GH = 24; // sprite + 1px outline all round
  const canvasFor = (rows) => {
    const c = document.createElement('canvas'); c.width = GW; c.height = GH;
    const x = c.getContext('2d');
    const on = (cx, cy) => rows[cy] && rows[cy][cx] && rows[cy][cx] !== '.';
    for (let y = -1; y <= 22; y++) for (let X = -1; X <= 16; X++) {
      if (on(X, y)) { x.fillStyle = PAL[rows[y][X]]; x.fillRect(X + 1, y + 1, 1, 1); }
      else if (on(X - 1, y) || on(X + 1, y) || on(X, y - 1) || on(X, y + 1)) { x.fillStyle = 'rgba(167,139,250,.55)'; x.fillRect(X + 1, y + 1, 1, 1); }
    }
    return c;
  };
  const SPRITES = Object.fromEntries(Object.entries(FRAMES).map(([k, v]) => [k, canvasFor(v)]));

  const wrap = document.createElement('div');
  wrap.className = 'mbot';
  wrap.innerHTML = `
    <section class="mbot__panel" id="mbotPanel" role="dialog" aria-modal="false" aria-labelledby="mbotTitle" hidden>
      <header class="mbot__head">
        <div><h2 id="mbotTitle">Ask mini Moody</h2><p>Search my projects, skills, courses and certifications.</p></div>
        <button type="button" class="icon-btn" id="mbotClose" aria-label="Close assistant"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
      </header>
      <div class="mbot__log" id="mbotLog" aria-live="polite"></div>
      <div class="mbot__chips" id="mbotChips"></div>
      <form class="mbot__form" id="mbotForm" autocomplete="off">
        <input id="mbotInput" type="text" placeholder="e.g. Which projects use AI?" aria-label="Ask a question about Mohamed's portfolio">
        <button type="submit" class="btn btn--primary" aria-label="Search">Ask</button>
      </form>
    </section>
    <button type="button" class="mini" id="mini" aria-label="Feeling lost? Open the portfolio assistant" aria-haspopup="dialog" aria-expanded="false">
      <canvas width="${GW}" height="${GH}"></canvas>
      <span class="mini__shadow" aria-hidden="true"></span>
      <span class="mini__bubble" aria-hidden="true"></span>
    </button>`;
  document.body.appendChild(wrap);
  const panel = $('#mbotPanel'), log = $('#mbotLog'), input = $('#mbotInput');
  const mini = $('#mini'), cv = $('canvas', mini), g = cv.getContext('2d'), bub = $('.mini__bubble', mini);
  let frame = 'idle';
  let draw = (f) => { frame = f; g.clearRect(0, 0, GW, GH); g.drawImage(SPRITES[f], 0, 0); };
  draw('idle');

  /* ---------- Movement ----------
     Prefers to PEEK over the top edge of something on screen (a card, the terminal…), showing only
     his head and hands and moving with the page. Only when there's nothing to peek over does he float
     at the screen edge. */
  const PEEK_ROWS = BASE.slice(0, 11).concat(['..SSS......SSS..']);
  SPRITES.peek = canvasFor(PEEK_ROWS);
  SPRITES.peekBlink = canvasFor(FRAMES.blink.slice(0, 11).concat(['..SSS......SSS..']));
  SPRITES.peekHappy = canvasFor(FRAMES.happy.slice(0, 11).concat(['..SSS......SSS..']));
  const PH = 12 + 2; // peek sprite height in pixels incl. outline
  const PERCH_SEL = '.terminal, #projectsGrid .project:not(.is-hidden), .cert, #skillsGrid .card, .about__facts, .stats__grid, .edu__now, .edu__groups .card, .contact .btn--lg';
  const st = { x: innerWidth - 120, y: innerHeight * .4, vx: 0, vy: 0, side: 'r', face: -1, lag: 0, mode: 'float', perch: null, frac: .78, next: null, since: 0 };
  const mouse = { x: -999, y: -999 };
  let lastScroll = scrollY, t0 = performance.now(), scrollT, moving = false;
  const sc = () => SCALE();
  const sizeW = () => GW * sc(), sizeH = () => (st.mode === 'perch' ? PH : GH) * sc();
  const targetX = () => (st.side === 'r' ? innerWidth - sizeW() - (innerWidth < 700 ? 10 : 26) : (innerWidth < 700 ? 10 : 26));
  const usable = (el) => { const r = el.getBoundingClientRect(); return r.width >= 120 && r.top > 84 + PH * 3 && r.top < innerHeight * .78 && r.left > -10 && r.right < innerWidth + 10; };
  const ledgeOK = (el) => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.top > 70 && r.top < innerHeight - 10; };

  function setFrame(f) { // map idle/blink/happy to the peek versions while perched
    const map = { idle: 'peek', blink: 'peekBlink', happy: 'peekHappy', wave: 'peekHappy' };
    const key = st.mode === 'perch' ? (map[f] || 'peek') : f;
    cv.width = GW; cv.height = st.mode === 'perch' ? PH : GH;
    g.clearRect(0, 0, cv.width, cv.height); g.drawImage(SPRITES[key], 0, 0); frame = f;
  }
  draw = setFrame;

  function choosePerch() {
    const els = $$(PERCH_SEL).filter(usable);
    if (!els.length) return null;
    const mid = innerHeight * .42, cur = st.perch;
    els.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (Math.abs(ra.top - mid) + (a === cur ? 400 : 0)) - (Math.abs(rb.top - mid) + (b === cur ? 400 : 0));
    });
    return els[0];
  }
  function perchOn(el) {
    st.perch = el; st.mode = 'perch'; st.next = null; st.since = performance.now();
    st.frac = .2 + Math.random() * .6;
    mini.classList.add('is-perched'); mini.classList.remove('is-ducked');
    mini.classList.remove('pop'); void mini.offsetWidth; mini.classList.add('pop');
    setFrame('idle');
  }
  function floatMode() {
    if (st.mode === 'float') return;
    const r = mini.getBoundingClientRect(); st.x = r.left; st.y = r.top; st.vx = st.vy = 0;
    st.mode = 'float'; st.perch = null; mini.classList.remove('is-perched', 'pop'); setFrame('idle');
  }
  const perchSpot = (el) => { const r = el.getBoundingClientRect(); return { x: Math.max(6, Math.min(innerWidth - GW * sc() - 6, r.left + r.width * st.frac - GW * sc() / 2)), y: r.top - (PH - 2) * sc() - (GH - PH) * sc() }; };
  function relocate() {
    if (st.mode === 'travel') return;
    const el = choosePerch();
    if (!el) { floatMode(); return; }
    if (el === st.perch) return;
    const go = () => {                               // leave the ledge and glide over slowly
      const r = mini.getBoundingClientRect();
      st.x = r.left; st.y = r.top - (st.mode === 'perch' ? (GH - PH) * sc() : 0); st.vx = st.vy = 0;
      st.mode = 'travel'; st.next = el; st.frac = .2 + Math.random() * .6;
      mini.classList.remove('is-perched', 'is-ducked', 'pop'); setFrame('idle');
    };
    if (st.mode === 'perch') { mini.classList.add('is-ducked'); setTimeout(go, 450); } else go();
  }

  addEventListener('pointermove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
  addEventListener('scroll', () => {
    const d = scrollY - lastScroll; lastScroll = scrollY;
    st.lag = Math.max(-90, Math.min(90, st.lag - d * .35));
    moving = true; clearTimeout(scrollT);
    scrollT = setTimeout(() => { moving = false; if (st.mode !== 'perch' || !ledgeOK(st.perch) || (!usable(st.perch) && performance.now() - st.since > 2500)) relocate(); }, 650);
  }, { passive: true });
  addEventListener('resize', () => relocate());

  /* fading pixel trail while he moves */
  const trailLayer = document.createElement('div'); trailLayer.className = 'mini-trail'; trailLayer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(trailLayer);
  let lastDot = 0;
  function trail(speed) {
    if (reduced || speed < 1.1) return;
    const now = performance.now(); if (now - lastDot < 40) return; lastDot = now;
    const d = document.createElement('i');
    const sz = 4 + Math.round(Math.random() * 3);
    d.style.cssText = `left:${(st.x + GW * sc() / 2 + (Math.random() - .5) * 14).toFixed(0)}px;top:${(st.y + GH * sc() * .62 + (Math.random() - .5) * 10).toFixed(0)}px;width:${sz}px;height:${sz}px`;
    trailLayer.appendChild(d);
    setTimeout(() => d.remove(), 900);
  }
  function tick(now) {
    const t = (now - t0) / 1000;
    const md = Math.hypot(mouse.x - (st.x + sizeW() / 2), mouse.y - (st.y + sizeH() / 2));
    if (st.mode === 'perch') {
      if (!ledgeOK(st.perch)) { if (!moving) relocate(); else { mini.classList.add('is-ducked'); } }
      else {
        const r = st.perch.getBoundingClientRect();
        st.x = Math.max(6, Math.min(innerWidth - sizeW() - 6, r.left + r.width * st.frac - sizeW() / 2));
        st.y = r.top - (PH - 2) * sc();            // hands rest right on the edge
        st.face = mouse.x > st.x + sizeW() / 2 ? 1 : -1;
        mini.style.transform = `translate(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px)`;
        cv.style.transform = `scaleX(${st.face})`;
      }
    } else if (st.mode === 'travel') {
      if (!ledgeOK(st.next)) { st.mode = 'float'; }
      else {
        const p = perchSpot(st.next);
        st.vx += (p.x - st.x) * .012; st.vy += (p.y - st.y) * .012; st.vx *= .88; st.vy *= .88;   // slow, floaty glide
        const sp = Math.hypot(st.vx, st.vy); if (sp > 7) { st.vx *= 7 / sp; st.vy *= 7 / sp; }
        st.x += st.vx; st.y += st.vy;
        st.face = st.vx > 0 ? 1 : -1;
        const tilt = Math.max(-10, Math.min(10, st.vx * 1.4));
        mini.style.transform = `translate(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px)`;
        cv.style.transform = `scaleX(${st.face}) rotate(${(tilt * st.face).toFixed(1)}deg)`;
        trail(sp);
        if (Math.hypot(p.x - st.x, p.y - st.y) < 3 && sp < .6) perchOn(st.next);
      }
    } else {
      let tx = targetX(), ty = innerHeight * .42 + st.lag;
      if (md < 220 && panel.hidden) { tx += (mouse.x - st.x) * .06; ty += (mouse.y - st.y) * .06; }
      st.lag *= .96;
      st.vx += (tx - st.x) * .014; st.vy += (ty - st.y) * .02; st.vx *= .88; st.vy *= .86;
      trail(Math.hypot(st.vx, st.vy));
      st.x += st.vx; st.y += st.vy;
      st.x = Math.max(6, Math.min(innerWidth - sizeW() - 6, st.x)); st.y = Math.max(70, Math.min(innerHeight - sizeH() - 12, st.y));
      if (Math.abs(st.vx) > .6) st.face = st.vx > 0 ? 1 : -1; else st.face = st.side === 'r' ? -1 : 1;
      const bob = reduced ? 0 : Math.sin(t * 2.4) * 5;
      const tilt = Math.max(-14, Math.min(14, st.vx * 1.6));
      mini.style.transform = `translate(${st.x.toFixed(1)}px, ${(st.y + bob).toFixed(1)}px)`;
      cv.style.transform = `scaleX(${st.face}) rotate(${(tilt * st.face).toFixed(1)}deg)`;
      mini.style.setProperty('--sh', (1 - (bob + 5) / 20).toFixed(2));
    }
    mini.classList.toggle('edge-l', st.x < innerWidth / 2);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  setTimeout(relocate, 600);
  setInterval(() => { if (st.mode === 'float' && !moving && panel.hidden) { const el = choosePerch(); if (el) perchOn(el); } }, 3000); // keep looking for a ledge

  /* ---------- Blink + little animations ---------- */
  const blink = () => { if (frame === 'idle') { draw('blink'); setTimeout(() => frame === 'blink' && draw('idle'), 140); } setTimeout(blink, 2600 + Math.random() * 2600); };
  setTimeout(blink, 1800);
  const wave = (ms = 1200) => { draw('wave'); setTimeout(() => draw('idle'), ms); };

  /* ---------- Speech bubble + section hints ---------- */
  let hushT;
  const speak = (text, ms = 3200, f) => {
    if (!panel.hidden) return;
    bub.textContent = text; mini.classList.add('talking');
    if (f) draw(f);
    clearTimeout(hushT); hushT = setTimeout(() => { mini.classList.remove('talking'); if (frame !== 'idle') draw('idle'); }, ms);
  };
  const HINTS = {
    about: ["That's me! Hi 👋", 'wave'], skills: ['Click a skill to see where I used it', 'happy'], projects: ['Click any card for the details', 'wave'],
    education: ['APU, graduating 2028 🎓', 'happy'], certifications: ['Every badge can be verified', 'happy'], contact: ['Say hi, I reply fast 📬', 'wave']
  };
  const seenHint = new Set();
  let lastSec = '';
  const secIO = new IntersectionObserver((ens) => ens.forEach((en) => {
    if (!en.isIntersecting || en.target.id === lastSec) return;
    lastSec = en.target.id;
    st.side = innerWidth < 900 ? 'r' : (st.side === 'r' ? 'l' : 'r'); // when floating, switch sides per section
    const h = HINTS[lastSec];
    if (h && !seenHint.has(lastSec)) { seenHint.add(lastSec); setTimeout(() => speak(h[0], 3400, h[1]), 500); }
  }), { threshold: .35 });
  $$('main section[id]').forEach((sec) => secIO.observe(sec));
  setTimeout(() => speak("Hi! I'm mini Moody. Click me if you're lost!", 4200, 'wave'), 5200);

  const hoverOn = () => speak('Feeling lost? Click me!', 99999, 'happy');
  const hoverOff = () => { clearTimeout(hushT); mini.classList.remove('talking'); draw('idle'); };
  mini.addEventListener('pointerenter', hoverOn); mini.addEventListener('pointerleave', hoverOff);
  mini.addEventListener('focus', hoverOn); mini.addEventListener('blur', hoverOff);

  // compatibility with the assistant code below
  const hush = () => hoverOff();
  const peekers = [{ btn: mini }];
  const heroVisible = { v: false };

  /* ---------- Knowledge from the page itself ---------- */
  const certs = $$('.cert').map((c) => ({ title: $('h3', c)?.textContent.trim() || '', text: $('p', c)?.textContent || '' }));
  const projects = (window.PROJECTS || (typeof PROJECTS !== 'undefined' ? PROJECTS : [])).map((p, i) => ({ ...p, i }));
  const skills = typeof SKILLS !== 'undefined' ? SKILLS : {};
  const courses = typeof COURSEWORK !== 'undefined' ? COURSEWORK : {};
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#. ]/g, ' ');
  const STOP = new Set('a an the and or of to in on for with is are do does did what which who how his he me my show about any some has have can i you your use used uses using project projects'.split(' '));
  const SYN = { ai: ['ai', 'gemini', 'openai', 'rag', 'llm', 'chatbot', 'artificial'], web: ['web', 'next.js', 'website', 'react', 'html'], database: ['sql', 'postgresql', 'supabase', 'database', 'pgvector'], low: ['c', 'assembly', 'nasm', 'x86-64'] };
  const terms = (q) => {
    const t = norm(q).split(/\s+/).filter((w) => w && !STOP.has(w));
    const out = new Set(t);
    t.forEach((w) => Object.entries(SYN).forEach(([k, list]) => { if (w === k || list.includes(w)) list.forEach((x) => out.add(x)); }));
    return [...out];
  };
  const score = (text, ts) => { const n = ' ' + norm(text) + ' '; return ts.reduce((s, t) => s + (n.includes(' ' + t + ' ') ? 3 : n.includes(t) && t.length > 2 ? 1 : 0), 0); };

  function answer(q) {
    const nq = norm(q);
    // direct intents
    if (/(contact|email|reach|hire|message)/.test(nq)) return { text: 'The quickest way is email: moody.dewidar@gmail.com. You can also find me on LinkedIn.', actions: [['Copy email', () => P.copyEmail && P.copyEmail()], ['Go to contact', () => P.go && P.go('contact')]] };
    if (/(resume|cv)/.test(nq)) return { text: 'Here is my resume.', actions: [['Download resume', () => { location.href = 'assets/resume.pdf'; }]] };
    if (/(certif|badge|course completion)/.test(nq) && !terms(q).filter((t) => !/certif|badge/.test(t)).length) return { text: `I have ${certs.length} certifications from Claude Academy (Anthropic) and Google Cloud.`, actions: [['See certifications', () => P.go && P.go('certifications')]] };
    if (/(study|degree|university|apu|graduat|semester|education)/.test(nq)) return { text: 'BSc Computer Science at Asia Pacific University (APU) in Kuala Lumpur, graduating in 2028.', actions: [['See education', () => P.go && P.go('education')]] };
    if (/(intro|animation)/.test(nq)) return { text: 'Want to see the opening again?', actions: [['Replay intro', () => P.replayIntro && P.replayIntro()]] };

    const ts = terms(q);
    if (!ts.length) return { text: 'Try asking about a technology (like "Python" or "AI"), a project, or my certifications.' };
    const hits = [];
    projects.forEach((p) => { const s = score(p.title + ' ' + p.description + ' ' + p.tech.join(' ') + ' ' + (p.category || ''), ts) + score(p.title, ts) * 2; if (s) hits.push({ s, kind: 'Project', title: p.title, sub: p.tech.slice(0, 3).join(', '), run: () => { P.go && P.go('projects'); setTimeout(() => P.openProject && P.openProject(p.i), 450); } }); });
    Object.entries(skills).forEach(([g, items]) => items.forEach((it) => { const s = score(it, ts); if (s >= 3) hits.push({ s: s - 1, kind: 'Skill', title: it, sub: g, run: () => { P.applyFilter && P.applyFilter({ tech: it }); P.go && P.go('projects'); } }); }));
    Object.values(courses).flat().forEach((c) => { const s = score(c, ts); if (s >= 3) hits.push({ s: s - 2, kind: 'Course', title: c, sub: 'APU module', run: () => P.go && P.go('education') }); });
    certs.forEach((c) => { const s = score(c.title + ' ' + c.text, ts); if (s >= 3) hits.push({ s: s - 2, kind: 'Certification', title: c.title, sub: 'Verified badge', run: () => P.go && P.go('certifications') }); });
    hits.sort((a, b) => b.s - a.s);
    if (!hits.length) return { text: `I couldn't find "${q}" in my portfolio. Try a technology, a project name, or "contact".` };
    return { text: `Here's what I found for "${q}":`, hits: hits.slice(0, 6) };
  }

  function say(html, who = 'bot') {
    const m = document.createElement('div');
    m.className = 'mbot__msg mbot__msg--' + who;
    m.innerHTML = html;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }
  function ask(q) {
    if (!q.trim()) return;
    $('#mbotChips').hidden = true;
    say(esc(q), 'me');
    const a = answer(q);
    const m = say(esc(a.text));
    const add = (label, sub, kind, run) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'mbot__hit';
      b.innerHTML = `${kind ? `<small>${esc(kind)}</small>` : ''}<strong>${esc(label)}</strong>${sub ? `<span>${esc(sub)}</span>` : ''}`;
      b.addEventListener('click', () => { closePanel(); run(); });
      m.appendChild(b);
    };
    (a.hits || []).forEach((h) => add(h.title, h.sub, h.kind, h.run));
    (a.actions || []).forEach(([label, run]) => add(label, '', '', run));
  }

  const CHIPS = ['Which projects use AI?', 'Show me web apps', 'What can he code in?', 'Certifications', 'Download resume', 'How do I contact him?'];
  $('#mbotChips').innerHTML = CHIPS.map((c) => `<button type="button" class="mbot__chip">${esc(c)}</button>`).join('');
  $('#mbotChips').addEventListener('click', (e) => { const c = e.target.closest('.mbot__chip'); if (c) ask(c.textContent); });
  $('#mbotForm').addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); input.value = ''; });

  /* ---------- Open / close ---------- */
  let greeted = false;
  function openPanel() {
    peekers.forEach(hush);
    panel.hidden = false; requestAnimationFrame(() => panel.classList.add('is-open'));
    peekers.forEach((p) => p.btn.setAttribute('aria-expanded', 'true')); wrap.classList.add('is-open');
    if (!greeted) { greeted = true; say("Hi, I'm mini Moody 👋 Ask me anything about his projects, skills or certifications, or tap a suggestion."); }
    setTimeout(() => input.focus(), 50);
  }
  function closePanel() {
    panel.classList.remove('is-open'); peekers.forEach((p) => p.btn.setAttribute('aria-expanded', 'false')); wrap.classList.remove('is-open');
    setTimeout(() => { panel.hidden = true; }, reduced ? 0 : 200);
  }
  let lastBtn = mini;
  peekers.forEach((p) => p.btn.addEventListener('click', (e) => { e.stopPropagation(); lastBtn = p.btn; panel.hidden ? openPanel() : closePanel(); }));
  $('#mbotClose').addEventListener('click', () => { closePanel(); lastBtn.focus(); });
  panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closePanel(); lastBtn.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !panel.contains(e.target)) closePanel(); });
})();
