/* Wher — وسیله‌م کجاست؟  |  by RITM · TheRITM.cv */
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const fa = n => Number(n).toLocaleString('fa-IR');
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s || '').toLowerCase()
    .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[\u200c\u064b-\u0652]/g, '').trim();

  /* ---------- IndexedDB ---------- */
  const DB = {
    db: null,
    open() {
      return new Promise((res, rej) => {
        const r = indexedDB.open('wher', 1);
        r.onupgradeneeded = () => {
          const d = r.result;
          d.createObjectStore('items', { keyPath: 'id' });
          d.createObjectStore('places', { keyPath: 'id' });
        };
        r.onsuccess = () => { this.db = r.result; res(); };
        r.onerror = () => rej(r.error);
      });
    },
    tx(store, mode = 'readonly') { return this.db.transaction(store, mode).objectStore(store); },
    all(store) { return new Promise(r => { const q = this.tx(store).getAll(); q.onsuccess = () => r(q.result || []); }); },
    put(store, v) { return new Promise(r => { const q = this.tx(store, 'readwrite').put(v); q.onsuccess = () => r(v); }); },
    del(store, id) { return new Promise(r => { const q = this.tx(store, 'readwrite').delete(id); q.onsuccess = () => r(); }); },
    clear(store) { return new Promise(r => { const q = this.tx(store, 'readwrite').clear(); q.onsuccess = () => r(); }); }
  };

  const state = { items: [], places: [], filter: null, q: '', editing: null, photo: null };

  const toast = msg => {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
  };

  /* ---------- Places ---------- */
  async function ensurePlace(name) {
    name = name.trim().replace(/\s*[>›]\s*/g, ' › ');
    if (!name) return null;
    let p = state.places.find(x => norm(x.name) === norm(name));
    if (!p) { p = { id: uid(), name, created: Date.now() }; await DB.put('places', p); state.places.push(p); }
    return p;
  }
  const placeName = id => state.places.find(p => p.id === id)?.name || 'بدون مکان';
  const placeEmoji = name => {
    const n = norm(name);
    const map = [['آشپز', '🍳'], ['خواب', '🛏️'], ['حمام', '🛁'], ['ماشین', '🚗'], ['انبار', '📦'], ['جعبه', '📦'], ['کمد', '🗄️'],
      ['کشو', '🗃️'], ['میز', '🖥️'], ['کیف', '🎒'], ['دفتر', '💼'], ['پذیرایی', '🛋️'], ['حیاط', '🌿'], ['گاراژ', '🔧'], ['قفسه', '📚']];
    return (map.find(([k]) => n.includes(k)) || [, '📍'])[1];
  };

  /* ---------- Render ---------- */
  function highlight(text, q) {
    const t = esc(text); if (!q) return t;
    const i = norm(text).indexOf(norm(q));
    if (i < 0) return t;
    return esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + q.length)) + '</mark>' + esc(text.slice(i + q.length));
  }

  function matches(it, q) {
    if (!q) return true;
    const hay = norm([it.name, it.note, (it.tags || []).join(' '), placeName(it.placeId)].join(' '));
    return norm(q).split(/\s+/).every(w => hay.includes(w));
  }

  function renderStats() {
    $('#stats').innerHTML = `<span><b>${fa(state.items.length)}</b> وسیله</span><span>·</span><span><b>${fa(state.places.length)}</b> مکان</span>`;
  }

  function renderFilter() {
    const used = state.places.filter(p => state.items.some(i => i.placeId === p.id));
    $('#placeFilter').innerHTML = used.length ? [`<button class="chip ${!state.filter ? 'active' : ''}" data-filter="">همه</button>`,
      ...used.map(p => `<button class="chip ${state.filter === p.id ? 'active' : ''}" data-filter="${p.id}">${placeEmoji(p.name)} ${esc(p.name)}</button>`)].join('') : '';
  }

  function renderItems() {
    const list = state.items
      .filter(i => (!state.filter || i.placeId === state.filter) && matches(i, state.q))
      .sort((a, b) => b.updated - a.updated);
    $('#items').innerHTML = list.map(i => `
      <article class="item" data-id="${i.id}">
        <div class="ph">${i.photo ? `<img src="${i.photo}" alt="" loading="lazy">` : placeEmoji(placeName(i.placeId))}</div>
        <div class="meta">
          <h4>${highlight(i.name, state.q)}</h4>
          <div class="where">📍 ${highlight(placeName(i.placeId), state.q)}</div>
        </div>
      </article>`).join('');
    const none = !state.items.length;
    $('#itemsEmpty').hidden = !none;
    if (!none && !list.length) $('#items').innerHTML = `<div class="empty" style="grid-column:1/-1"><h2>چیزی پیدا نشد</h2><p>یه کلمه‌ی دیگه رو امتحان کن.</p></div>`;
  }

  function renderPlaces() {
    $('#placeList').innerHTML = state.places.map(p => `<option value="${esc(p.name)}">`).join('');
    const sorted = [...state.places].sort((a, b) => a.name.localeCompare(b.name, 'fa'));
    $('#places').innerHTML = sorted.length ? sorted.map(p => {
      const c = state.items.filter(i => i.placeId === p.id).length;
      return `<div class="place" data-pid="${p.id}">
        <div class="ico">${placeEmoji(p.name)}</div>
        <div class="t"><b>${esc(p.name)}</b><small>${fa(c)} وسیله</small></div>
        <button class="icon-btn" data-open="${p.id}" title="نمایش وسایل">👁️</button>
        <button class="icon-btn" data-qr="${p.id}" title="برچسب QR">▦</button>
        <button class="icon-btn" data-delp="${p.id}" title="حذف">🗑️</button>
      </div>`;
    }).join('') : `<div class="empty"><h2>هنوز مکانی نساختی</h2><p>مکان‌ها موقع ثبت وسیله هم خودکار ساخته می‌شن.</p></div>`;
  }

  const renderAll = () => { renderStats(); renderFilter(); renderItems(); renderPlaces(); };

  /* ---------- Views ---------- */
  function show(view) {
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === view));
    $$('.view').forEach(v => v.hidden = v.id !== 'view-' + view);
  }

  /* ---------- Item sheet ---------- */
  function openItem(item) {
    state.editing = item || null; state.photo = item?.photo || null;
    $('#sheetTitle').textContent = item ? 'ویرایش وسیله' : 'وسیله‌ی جدید';
    $('#fName').value = item?.name || '';
    $('#fPlace').value = item ? placeName(item.placeId) : (state.filter ? placeName(state.filter) : '');
    $('#fTags').value = (item?.tags || []).join('، ');
    $('#fNote').value = item?.note || '';
    $('#deleteItem').hidden = !item;
    setPreview(state.photo);
    $('#itemSheet').showModal();
    if (!item) setTimeout(() => $('#fName').focus(), 250);
  }
  function setPreview(src) {
    $('#photoPreview').hidden = !src; $('#photoHint').hidden = !!src;
    if (src) $('#photoPreview').src = src;
  }
  function compress(file) {
    return new Promise((res, rej) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 900, s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = img.width * s; c.height = img.height * s;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', .78));
      };
      img.onerror = rej; img.src = url;
    });
  }

  async function saveItem(e) {
    e.preventDefault();
    const name = $('#fName').value.trim(); if (!name) return;
    const place = await ensurePlace($('#fPlace').value || 'بدون مکان');
    const it = state.editing ? { ...state.editing } : { id: uid(), created: Date.now() };
    Object.assign(it, {
      name, placeId: place.id, photo: state.photo, note: $('#fNote').value.trim(), updated: Date.now(),
      tags: $('#fTags').value.split(/[،,]/).map(s => s.trim()).filter(Boolean)
    });
    await DB.put('items', it);
    const idx = state.items.findIndex(x => x.id === it.id);
    idx >= 0 ? state.items[idx] = it : state.items.push(it);
    $('#itemSheet').close(); renderAll(); toast(state.editing ? 'به‌روز شد ✓' : 'ثبت شد ✓');
    if (navigator.vibrate) navigator.vibrate(15);
  }

  /* ---------- QR ---------- */
  function openQr(pid) {
    const p = state.places.find(x => x.id === pid); if (!p) return;
    const url = location.href.split('#')[0] + '#place=' + pid;
    const qr = qrcode(0, 'M'); qr.addData(url); qr.make();
    $('#qrTitle').textContent = p.name;
    $('#qrBox').innerHTML = qr.createImgTag(8, 0) + `<div style="color:#111;font-weight:800;margin-top:10px">${esc(p.name)}</div>`;
    $('#qrSheet').showModal();
  }

  /* ---------- Backup ---------- */
  function exportData() {
    const blob = new Blob([JSON.stringify({ app: 'wher', v: 1, at: new Date().toISOString(), items: state.items, places: state.places })], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `wher-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    toast('فایل پشتیبان ساخته شد');
  }
  async function importData(file) {
    try {
      const d = JSON.parse(await file.text());
      if (d.app !== 'wher') throw 0;
      for (const p of d.places || []) await DB.put('places', p);
      for (const i of d.items || []) await DB.put('items', i);
      await load(); toast('اطلاعات وارد شد ✓');
    } catch { toast('این فایل معتبر نیست'); }
  }

  /* ---------- Hash routing (QR deep links) ---------- */
  function route() {
    const h = location.hash;
    if (h.startsWith('#place=')) { state.filter = h.slice(7); show('items'); renderAll(); }
    else if (h === '#add') openItem();
  }

  async function load() {
    [state.items, state.places] = await Promise.all([DB.all('items'), DB.all('places')]);
    renderAll();
  }

  /* ---------- Events ---------- */
  function bind() {
    $$('.tab').forEach(t => t.onclick = () => show(t.dataset.view));
    $$('[data-action="add"]').forEach(b => b.onclick = () => openItem());
    $$('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
    $$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));

    $('#q').addEventListener('input', e => { state.q = e.target.value.trim(); renderItems(); });
    $('#placeFilter').onclick = e => { const b = e.target.closest('[data-filter]'); if (!b) return; state.filter = b.dataset.filter || null; renderFilter(); renderItems(); };
    $('#items').onclick = e => { const c = e.target.closest('.item'); if (c) openItem(state.items.find(i => i.id === c.dataset.id)); };

    $('#photoInput').onchange = async e => { const f = e.target.files[0]; if (!f) return; state.photo = await compress(f); setPreview(state.photo); e.target.value = ''; };
    $('#itemForm').onsubmit = saveItem;
    $('#deleteItem').onclick = async () => {
      if (!state.editing || !confirm('این وسیله حذف بشه؟')) return;
      await DB.del('items', state.editing.id); state.items = state.items.filter(i => i.id !== state.editing.id);
      $('#itemSheet').close(); renderAll(); toast('حذف شد');
    };

    $('#placeForm').onsubmit = async e => { e.preventDefault(); await ensurePlace($('#placeName').value); $('#placeName').value = ''; renderAll(); toast('مکان اضافه شد'); };
    $('#places').onclick = async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.qr) openQr(b.dataset.qr);
      if (b.dataset.open) { state.filter = b.dataset.open; show('items'); renderAll(); }
      if (b.dataset.delp) {
        const n = state.items.filter(i => i.placeId === b.dataset.delp).length;
        if (n) return toast(`اول ${fa(n)} وسیله‌ی این مکان رو جابه‌جا کن`);
        await DB.del('places', b.dataset.delp); state.places = state.places.filter(p => p.id !== b.dataset.delp); renderAll();
      }
    };
    $('#printQr').onclick = () => window.print();

    $('#exportBtn').onclick = exportData;
    $('#importFile').onchange = e => e.target.files[0] && importData(e.target.files[0]);
    $('#wipeBtn').onclick = async () => {
      if (!confirm('مطمئنی؟ همه چیز پاک می‌شه.')) return;
      await DB.clear('items'); await DB.clear('places'); await load(); toast('همه چیز پاک شد');
    };

    addEventListener('hashchange', route);
    addEventListener('keydown', e => { if (e.key === '/' && document.activeElement.tagName !== 'INPUT') { e.preventDefault(); $('#q').focus(); } });

    // PWA install prompt
    let deferred;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#installBtn').hidden = false; });
    $('#installBtn').onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#installBtn').hidden = true; };
    addEventListener('appinstalled', () => toast('Wher نصب شد 🎉'));
  }

  (async function init() {
    bind();
    await DB.open();
    await load();
    route();
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  })();
})();
