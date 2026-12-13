/*! Portfolio template — Kian Arvand (fictional)
 *  Crafted by RITM · https://TheRITM.cv · MIT License */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const fine = matchMedia('(pointer:fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Data (edit me) ---------- */
  const projects = [
    { t: 'Volta Audio', cat: 'web', y: 2026, role: 'Creative dev, WebGL', c: ['#7c3aed', '#22d3ee', '#f472b6'], kind: 'orb',
      d: 'Launch site for a modular synth: a real-time audio-reactive 3D scene, scroll-driven product reveal and a 60fps mobile fallback.', r: '+212% pre-orders' },
    { t: 'Nordlys Hotels', cat: 'brand', y: 2025, role: 'Brand system, motion', c: ['#f59e0b', '#ef4444', '#7c3aed'], kind: 'mesh',
      d: 'Identity and booking experience for a boutique hotel group, with a living gradient that shifts with local sunrise.', r: 'Awwwards SOTD' },
    { t: 'Orbit OS', cat: '3d', y: 2025, role: 'Three.js, GLSL', c: ['#22d3ee', '#4f46e5', '#10b981'], kind: 'grid',
      d: 'Interactive spatial dashboard for a satellite startup, rendering 40k live objects in the browser.', r: '40k objects @ 60fps' },
    { t: 'Kaffeehaus', cat: 'web', y: 2024, role: 'Design + build', c: ['#a16207', '#f97316', '#fde68a'], kind: 'mesh',
      d: 'Headless e-commerce for a specialty roaster, with a subscription flow that halved checkout time.', r: '−48% checkout time' },
    { t: 'Prism Type', cat: 'brand', y: 2024, role: 'Variable type tool', c: ['#ec4899', '#8b5cf6', '#06b6d4'], kind: 'orb',
      d: 'A playful specimen site for a variable typeface where every letter reacts to cursor velocity.', r: 'FWA of the Day' },
    { t: 'Terra Lab', cat: '3d', y: 2023, role: 'R3F, data viz', c: ['#16a34a', '#0ea5e9', '#84cc16'], kind: 'grid',
      d: 'Climate data told as a 3D globe journey, used in classrooms across 12 countries.', r: '1.2M visits' }
  ];
  const quotes = [
    ['“Kian turned a vague moodboard into the best-performing launch we\'ve ever had.”', 'Lena Fischer — Head of Brand, Volta Audio'],
    ['“Rare mix of taste and engineering. Shipped early, and it still feels like magic.”', 'Marco Ruiz — CTO, Orbit'],
    ['“Our team learned more from one sprint with Kian than from a year of tutorials.”', 'Aiko Tanaka — Design Lead, Nordlys']
  ];

  /* ---------- Loader ---------- */
  function loader() {
    return new Promise(res => {
      if (reduced) { $('#loader').classList.add('done'); return res(); }
      let n = 0; const el = $('#loaderCount');
      const tick = () => {
        n = Math.min(100, n + Math.ceil(Math.random() * 9));
        el.textContent = n;
        if (n < 100) setTimeout(tick, 28); else setTimeout(() => { $('#loader').classList.add('done'); res(); }, 250);
      };
      tick();
    });
  }

  /* ---------- Flow-field background ---------- */
  function field() {
    const c = $('#field'), x = c.getContext('2d');
    let w, h, pts, mouse = { x: -999, y: -999 };
    const N = innerWidth < 700 ? 50 : 110;
    const resize = () => {
      w = c.width = innerWidth * devicePixelRatio; h = c.height = innerHeight * devicePixelRatio;
      pts = Array.from({ length: N }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 }));
    };
    resize(); addEventListener('resize', resize);
    addEventListener('pointermove', e => { mouse.x = e.clientX * devicePixelRatio; mouse.y = e.clientY * devicePixelRatio; });
    const D = 140 * devicePixelRatio;
    (function frame() {
      const light = document.documentElement.dataset.theme === 'light';
      x.clearRect(0, 0, w, h);
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, dd = Math.hypot(dx, dy);
        if (dd < D * 1.4) { p.vx += dx / dd * .05; p.vy += dy / dd * .05; }
        p.vx *= .985; p.vy *= .985; p.x += p.vx + Math.sin(p.y * .002) * .15; p.y += p.vy + Math.cos(p.x * .002) * .15;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0; if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < D) { x.strokeStyle = (light ? 'rgba(79,70,229,' : 'rgba(185,140,255,') + (1 - d / D) * .35 + ')'; x.lineWidth = devicePixelRatio * .6; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
      }
      x.fillStyle = light ? 'rgba(79,70,229,.6)' : 'rgba(255,255,255,.7)';
      for (const p of pts) { x.beginPath(); x.arc(p.x, p.y, 1.3 * devicePixelRatio, 0, 7); x.fill(); }
      if (!reduced) requestAnimationFrame(frame);
    })();
  }

  /* ---------- Cursor + magnetic ---------- */
  function cursor() {
    if (!fine) return;
    const cur = $('#cursor'); let tx = 0, ty = 0, cx = 0, cy = 0;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
    (function loop() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.project,[data-tilt]')));
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  function tilt(el) {
    if (!fine) return;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  /* ---------- Projects ---------- */
  const art = p => {
    const vars = `--c1:${p.c[0]};--c2:${p.c[1]};--c3:${p.c[2]}`;
    if (p.kind === 'orb') return `<div class="art-mesh" style="${vars}" data-label="${p.t}"><div class="art-orb"></div></div>`;
    if (p.kind === 'grid') return `<div class="art-mesh art-grid" style="${vars};background-color:#0b0a14" data-label="${p.t}"></div>`;
    return `<div class="art-mesh" style="${vars}" data-label="${p.t}"></div>`;
  };
  function renderProjects() {
    $('#projects').innerHTML = projects.map((p, i) => `
      <article class="project reveal" data-cat="${p.cat}" data-i="${i}" tabindex="0">
        <div class="art">${art(p)}</div>
        <div class="info"><div><h3>${p.t}</h3><small>${p.role} · ${p.y}</small></div><span class="arrow">→</span></div>
      </article>`).join('');
    $$('.project').forEach(el => {
      tilt(el);
      const open = () => openProject(+el.dataset.i);
      el.addEventListener('click', open);
      el.addEventListener('keydown', e => e.key === 'Enter' && open());
    });
    $('#filters').onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('#filters button').forEach(x => x.classList.toggle('active', x === b));
      $$('.project').forEach(el => el.classList.toggle('hide', b.dataset.f !== 'all' && el.dataset.cat !== b.dataset.f));
    };
  }
  function openProject(i) {
    const p = projects[i];
    $('#mArt').innerHTML = art(p); $('#mCat').textContent = { web: 'Web', '3d': '3D', brand: 'Brand' }[p.cat];
    $('#mTitle').textContent = p.t; $('#mDesc').textContent = p.d;
    $('#mMeta').innerHTML = `<li><b>Year</b>${p.y}</li><li><b>Role</b>${p.role}</li><li><b>Result</b>${p.r}</li>`;
    $('#modal').showModal();
  }

  /* ---------- Reveal + counters + nav ---------- */
  function observe() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
      const n = e.target.querySelector('[data-count]'); if (n) count(n);
    }), { threshold: .15 });
    $$('.reveal').forEach(el => io.observe(el));

    const secs = $$('main section[id]'), links = $$('.links a');
    const so = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) links.forEach(a => a.classList.toggle('on', a.hash === '#' + e.target.id));
    }), { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(s => so.observe(s));

    let last = 0;
    addEventListener('scroll', () => { const y = scrollY; $('#nav').classList.toggle('hide', y > last && y > 300); last = y; }, { passive: true });
  }
  function count(el) {
    const to = +el.dataset.count, t0 = performance.now(), dur = 1600;
    (function step(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4); el.textContent = Math.round(to * e) + (k === 1 && to !== 99 ? '+' : ''); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  /* ---------- Rotator ---------- */
  function rotator() {
    const words = ['people remember', 'that feel alive', 'that load fast', 'worth sharing'];
    let i = 0; const el = $('#rotator');
    setInterval(() => {
      i = (i + 1) % words.length; el.style.opacity = 0;
      setTimeout(() => { el.textContent = words[i]; el.style.opacity = 1; }, 300);
    }, 3200);
    el.style.transition = 'opacity .3s';
  }

  /* ---------- Quotes ---------- */
  function quotesCarousel() {
    const dots = $('#quoteDots'); let i = 0, timer;
    dots.innerHTML = quotes.map((_, k) => `<button aria-label="Quote ${k + 1}" class="${k ? '' : 'on'}"></button>`).join('');
    const go = k => {
      i = k; $('#quote').style.opacity = $('#quoteBy').style.opacity = 0;
      setTimeout(() => { $('#quote').textContent = quotes[i][0]; $('#quoteBy').textContent = quotes[i][1]; $('#quote').style.opacity = $('#quoteBy').style.opacity = 1; }, 400);
      [...dots.children].forEach((d, j) => d.classList.toggle('on', j === i));
      clearInterval(timer); timer = setInterval(() => go((i + 1) % quotes.length), 6000);
    };
    dots.onclick = e => { const b = e.target.closest('button'); if (b) go([...dots.children].indexOf(b)); };
    timer = setInterval(() => go((i + 1) % quotes.length), 6000);
  }

  /* ---------- Theme ---------- */
  function theme() {
    const root = document.documentElement, saved = localStorage.getItem('theme');
    if (saved) root.dataset.theme = saved;
    $('#themeBtn').onclick = () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      const apply = () => { root.dataset.theme = next; localStorage.setItem('theme', next); };
      document.startViewTransition ? document.startViewTransition(apply) : apply();
    };
  }

  /* ---------- Command palette ---------- */
  function palette() {
    const dlg = $('#cmd'), input = $('#cmdInput'), list = $('#cmdList'); let sel = 0, items = [];
    const cmds = [
      ['Go to Work', '#work'], ['Go to About', '#about'], ['Go to Journey', '#journey'], ['Go to Contact', '#contact'],
      ['Toggle theme', () => $('#themeBtn').click()], ['Copy email', () => $('#copyEmail').click()],
      ...projects.map((p, i) => [`Open project: ${p.t}`, () => openProject(i)])
    ];
    const render = () => {
      const q = input.value.toLowerCase();
      items = cmds.filter(c => c[0].toLowerCase().includes(q)); sel = Math.min(sel, Math.max(0, items.length - 1));
      list.innerHTML = items.map((c, i) => `<li class="${i === sel ? 'sel' : ''}" data-i="${i}">${c[0]}<small>${typeof c[1] === 'string' ? 'Jump' : 'Action'}</small></li>`).join('') || '<li>No results</li>';
    };
    const run = c => { dlg.close(); typeof c[1] === 'string' ? $(c[1]).scrollIntoView({ behavior: 'smooth' }) : c[1](); };
    const open = () => { input.value = ''; sel = 0; render(); dlg.showModal(); input.focus(); };
    $('#cmdBtn').onclick = open;
    addEventListener('keydown', e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.open ? dlg.close() : open(); } });
    input.oninput = () => { sel = 0; render(); };
    input.onkeydown = e => {
      if (e.key === 'ArrowDown') { sel = (sel + 1) % items.length; render(); e.preventDefault(); }
      if (e.key === 'ArrowUp') { sel = (sel - 1 + items.length) % items.length; render(); e.preventDefault(); }
      if (e.key === 'Enter' && items[sel]) run(items[sel]);
    };
    list.onclick = e => { const li = e.target.closest('li[data-i]'); if (li) run(items[+li.dataset.i]); };
    dlg.addEventListener('click', e => e.target === dlg && dlg.close());
  }

  /* ---------- Contact ---------- */
  function contact() {
    const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2200); };
    $('#copyEmail').onclick = async () => { try { await navigator.clipboard.writeText('hello@kianarvand.dev'); toast('Email copied ✓'); } catch { toast('hello@kianarvand.dev'); } };
    $('#budget').onclick = e => { const b = e.target.closest('button'); if (b) $$('#budget button').forEach(x => x.classList.toggle('active', x === b)); };
    $('#form').onsubmit = e => {
      e.preventDefault(); const f = new FormData(e.target);
      const budget = $('#budget .active').textContent;
      location.href = `mailto:hello@kianarvand.dev?subject=${encodeURIComponent('Project inquiry from ' + f.get('name'))}&body=${encodeURIComponent(f.get('msg') + '\n\nBudget: ' + budget + '\n' + f.get('email'))}`;
      toast('Opening your mail app…'); e.target.reset();
    };
    const clock = () => $('#clock').textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit' }).format(new Date());
    clock(); setInterval(clock, 30000);
    $('#year').textContent = new Date().getFullYear();
    $$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
    $('#modal').addEventListener('click', e => e.target === $('#modal') && $('#modal').close());
  }

  /* ---------- Init ---------- */
  renderProjects(); theme(); field(); cursor(); $$('[data-tilt]').forEach(tilt);
  palette(); contact(); quotesCarousel(); rotator();
  loader().then(() => { document.body.classList.add('ready'); observe(); });
  if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  console.log('%c Crafted by RITM · TheRITM.cv ', 'background:#7c3aed;color:#fff;padding:6px 10px;border-radius:6px');
})();
