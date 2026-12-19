/* SharkDev portfolio: everything is drawn from content.json (edit it with /editor/). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Only allow https links and files from this site (no javascript: etc.)
  const safe = u => { u = String(u || '').trim(); return /^(https:\/\/|uploads\/|data\/|assets\/|\.\/|#)/i.test(u) ? u : ''; };
  const fmt = n => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);
  const rating = g => (g.upVotes + g.downVotes) ? Math.round(g.upVotes / (g.upVotes + g.downVotes) * 100) : null;
  const ago = iso => { if (!iso) return ''; const s = (Date.now() - new Date(iso)) / 1000;
    for (const [u, n] of [['year', 31536e3], ['month', 2592e3], ['day', 864e2], ['hour', 3600], ['minute', 60]]) if (s >= n) { const v = Math.floor(s / n); return `${v} ${u}${v > 1 ? 's' : ''} ago`; }
    return 'just now'; };
  const ytId = u => (String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/) || [])[1];
  const isVideo = u => /\.(mp4|webm|mov)(\?|$)/i.test(u || '');
  const setText = (sel, v) => $$(sel).forEach(el => { el.textContent = v; });
  const toast = msg => { const t = $('.toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); };
  const icons = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    trend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'
  };

  let C = {};          // content.json
  let games = [];      // Roblox games
  let groupInfo = null;

  /* ---------------- render: profile / hero ---------------- */
  function renderProfile() {
    const p = C.profile || {};
    document.title = `${p.name || 'Portfolio'} · ${p.role || 'Roblox developer'}`;
    setText('[data-brand]', (p.name || 'SHARKDEV').toUpperCase());
    setText('[data-initial]', (p.name || 'S')[0].toUpperCase());
    setText('[data-name]', p.name || '');
    setText('[data-role]', p.role || '');
    setText('[data-available]', p.available === false ? 'Busy right now' : (p.availableText || 'Open for work'));
    setText('[data-headline]', p.headline || '');
    setText('[data-headline-accent]', p.headlineAccent || '');
    setText('[data-intro]', p.intro || '');
    setText('[data-discord]', p.discord || '');
    setText('[data-year]', new Date().getFullYear());
    const bg = safe(p.heroImage);
    $$('[data-hero-bg]').forEach(el => { if (bg) el.style.backgroundImage = `url("${bg}")`; });
    const em = $('[data-email]'); if (p.email) { em.hidden = false; em.href = `mailto:${p.email}`; }
    $('[data-socials]').innerHTML = (p.socials || []).filter(s => safe(s.url)).map(s => `<a href="${esc(safe(s.url))}" target="_blank" rel="noopener">${esc(s.label)} ↗</a>`).join('');
    const c = C.contact || {};
    setText('[data-contact-title]', c.title || 'Let’s work together');
    setText('[data-contact-text]', c.text || '');
    const words = [p.role, C.studio?.name, ...(C.projects || []).map(x => x.title), ...(C.services || []).map(x => x.title)].filter(Boolean);
    const run = [...new Set(words)].map(w => `<span>${esc(w)}</span>`).join('');
    $('[data-ticker]').innerHTML = run + run;
  }

  function renderStats() {
    const s = C.stats || {};
    const tiles = [];
    if (s.useLiveRoblox !== false && games.length) {
      const v = games.reduce((a, g) => a + (g.visits || 0), 0), pl = games.reduce((a, g) => a + (g.playing || 0), 0);
      tiles.push([icons.eye, fmt(v) + '+', 'Visits across tracked games']);
      tiles.push([icons.users, fmt(pl), 'Playing right now']);
      tiles.push([icons.grid, String(games.length), 'Tracked public games']);
    }
    (s.extra || []).forEach(x => tiles.push([icons.trend, x.value, x.label]));
    const st = C.studio || {};
    let html = tiles.slice(0, 3).map(([i, b, l]) => `<div class="stat"><span class="stat-ico">${i}</span><div><b>${esc(b)}</b><small>${esc(l)}</small></div></div>`).join('');
    if (st.name) html += `<div class="stat gold"><span class="stat-ico">${icons.trophy}</span><div><small>${esc(st.role || 'Founder')}</small><b>${esc(st.name)}</b><small>${esc(st.group?.name ? st.group.role + ' · ' + st.group.name : 'Roblox studio')}</small></div></div>`;
    $('[data-stats]').innerHTML = html;
  }

  /* ---------------- render: projects ---------------- */
  const media = (src, alt) => {
    const u = safe(src); if (!u) return '';
    const y = ytId(u); if (y) return `<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="${esc(alt)}" loading="lazy">`;
    return isVideo(u) ? `<video src="${esc(u)}" muted loop playsinline autoplay preload="metadata"></video>` : `<img src="${esc(u)}" alt="${esc(alt)}" loading="lazy">`;
  };
  function renderProjects() {
    const list = C.projects || [];
    $('[data-projects]').innerHTML = list.length ? list.map(p => {
      const link = safe(p.link);
      const tag = link ? `a href="${esc(link)}" target="_blank" rel="noopener"` : 'article';
      return `<${tag} class="work reveal">
        ${p.image ? `<div class="work-img">${media(p.image, p.title)}</div>` : ''}
        ${link ? '<span class="arrow">→</span>' : ''}
        <div class="work-body">
          <div class="work-meta"><span>${esc(p.role || '')}</span><span>${esc(p.year || '')}</span></div>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.text || '')}</p>
          ${(p.tags || []).length ? `<div class="tags">${p.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
        </div></${link ? 'a' : 'article'}>`;
    }).join('') : '<p class="empty">No projects yet. Add some in the editor.</p>';
  }

  /* ---------------- render: games ---------------- */
  function renderGames() {
    const by = $('[data-games-sort]').value;
    const key = { visits: g => g.visits, playing: g => g.playing, rating: g => rating(g) ?? -1, updated: g => +new Date(g.updated || 0) }[by];
    const list = [...games].sort((a, b) => key(b) - key(a));
    $('[data-games]').innerHTML = list.length ? list.map(g => {
      const thumb = (g.thumbnails || [])[0] || g.icon || '';
      const r = rating(g);
      return `<a class="game reveal in" href="https://www.roblox.com/games/${encodeURIComponent(g.placeId)}" target="_blank" rel="noopener">
        <div class="game-thumb" style="background-image:url('${esc(/^https:\/\/[a-z0-9.-]*rbxcdn\.com\//i.test(thumb) ? thumb : '')}')">
          <span class="now"><span class="live-dot"></span>${fmt(g.playing)} playing</span></div>
        <div class="game-body">
          <div class="game-by">${esc(g.creator || '')}</div>
          <h3>${esc(g.name)}</h3>
          <div class="game-stats">
            <div><b>${fmt(g.visits)}</b><small>visits</small></div>
            <div><b>${r == null ? '–' : r + '%'}</b><small>liked</small></div>
            <div><b>${fmt(g.favorites)}</b><small>favs</small></div>
          </div>
          <span class="game-play">Play on Roblox →</span>
        </div></a>`;
    }).join('') : '<p class="empty">No public games found yet. Add place IDs or group IDs in the editor.</p>';
  }

  /* ---------------- render: studio ---------------- */
  function renderStudio() {
    const s = C.studio || {};
    if (!s.name) { $('#studio').hidden = true; return; }
    $('[data-studio-name]').innerHTML = `${esc(s.name)}<span>.</span>`;
    setText('[data-studio-role]', s.role || '');
    setText('[data-studio-text]', s.text || '');
    const logo = $('[data-studio-logo]'); if (safe(s.logo)) logo.src = safe(s.logo); else logo.remove();
    $$('[data-studio-link]').forEach(a => { a.href = safe(s.url) || '#'; a.target = '_blank'; a.rel = 'noopener'; });
    const g = s.group || {};
    const gl = $('[data-group-link]');
    if (safe(g.url)) { gl.href = safe(g.url); gl.target = '_blank'; gl.rel = 'noopener'; gl.textContent = g.name || 'My group'; } else gl.remove();
    const gi = groupInfo || {};
    $('[data-group]').innerHTML = g.name ? `
      <div class="gc-top"><span class="gc-ico" ${gi.icon ? `style="background-image:url('${esc(gi.icon)}')"` : ''}>${gi.icon ? '' : esc(g.name[0])}</span>
        <div><div class="gc-role">${esc(g.role || 'Lead')}</div><h3>${esc(g.name)}</h3></div></div>
      <div class="gc-stats">${gi.members != null ? `<div><b>${fmt(gi.members)}</b><small>Members</small></div>` : ''}<div><b>${esc(s.name)}</b><small>Studio</small></div></div>
      ${safe(g.url) ? `<a class="btn btn-ink btn-sm" href="${esc(safe(g.url))}" target="_blank" rel="noopener">Join on Roblox →</a>` : ''}` : '';
    if (!g.name) $('[data-group]').remove();
    $('[data-steps]').innerHTML = (s.steps || []).map((x, i) => `<article class="step reveal"><span class="n">0${i + 1}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></article>`).join('');
  }

  /* ---------------- render: gallery ---------------- */
  function renderGallery() {
    const list = (C.gallery || []).filter(g => safe(g.src));
    if (!list.length) { $('#gallery').hidden = true; return; }
    $('[data-gallery]').innerHTML = list.map((g, i) => {
      const u = safe(g.src), y = ytId(u);
      const inner = y ? `<img src="https://i.ytimg.com/vi/${y}/hqdefault.jpg" alt="${esc(g.caption)}" loading="lazy"><span class="play">▶</span>`
        : isVideo(u) ? `<video src="${esc(u)}" muted playsinline preload="metadata"></video><span class="play">▶</span>`
        : `<img src="${esc(u)}" alt="${esc(g.caption)}" loading="lazy">`;
      return `<button class="gal reveal" data-i="${i}">${inner}${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</button>`;
    }).join('');
    const lb = $('.lightbox');
    $('[data-gallery]').onclick = e => {
      const b = e.target.closest('.gal'); if (!b) return;
      const g = list[+b.dataset.i], u = safe(g.src), y = ytId(u);
      $('.lb-body', lb).innerHTML = y ? `<iframe src="https://www.youtube-nocookie.com/embed/${y}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`
        : isVideo(u) ? `<video src="${esc(u)}" controls autoplay playsinline></video>` : `<img src="${esc(u)}" alt="${esc(g.caption)}">`;
      $('.lb-cap', lb).textContent = g.caption || '';
      lb.hidden = false;
    };
    const close = () => { lb.hidden = true; $('.lb-body', lb).innerHTML = ''; };
    lb.onclick = e => { if (e.target === lb || e.target.classList.contains('lb-close')) close(); };
    addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) close(); });
  }

  /* ---------------- render: services + timeline ---------------- */
  function renderServices() {
    const sv = C.services || [], tl = C.timeline || [];
    if (!sv.length && !tl.length) { $('#services').hidden = true; return; }
    $('[data-services]').innerHTML = sv.map((x, i) => `<article class="service"><span class="n">${i + 1}</span><div><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></div></article>`).join('');
    $('[data-timeline]').innerHTML = tl.map(x => `<li><span class="when">${esc(x.when)}</span><h3>${esc(x.title)}</h3><p>${esc(x.text)}</p></li>`).join('');
  }

  /* ---------------- Roblox data ---------------- */
  // 1) data/games.json snapshot shows instantly. 2) Live numbers come from roproxy (a public Roblox API proxy).
  const rj = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status); return r.json(); };
  async function liveRoblox() {
    const R = C.roblox || {};
    const uids = new Set();
    await Promise.all((R.places || []).map(async p => {
      try { uids.add((await rj(`https://apis.roproxy.com/universes/v1/places/${encodeURIComponent(p)}/universe`)).universeId); } catch {}
    }));
    await Promise.all((R.groups || []).map(async id => {
      try { (await rj(`https://games.roproxy.com/v2/groups/${encodeURIComponent(id)}/games?accessFilter=Public&limit=50&sortOrder=Desc`)).data.forEach(g => uids.add(g.id)); } catch {}
    }));
    const ids = [...uids].filter(Boolean);
    if (!ids.length) return null;
    const out = [];
    for (let i = 0; i < ids.length; i += 50) {
      const q = ids.slice(i, i + 50).join(',');
      const [det, vot, th] = await Promise.all([
        rj(`https://games.roproxy.com/v1/games?universeIds=${q}`),
        rj(`https://games.roproxy.com/v1/games/votes?universeIds=${q}`).catch(() => ({ data: [] })),
        rj(`https://thumbnails.roproxy.com/v1/games/multiget/thumbnails?universeIds=${q}&countPerUniverse=1&defaults=true&size=768x432&format=Png&isCircular=false`).catch(() => ({ data: [] }))
      ]);
      det.data.forEach(d => {
        const v = vot.data.find(x => x.id === d.id) || {};
        out.push({ universeId: d.id, placeId: d.rootPlaceId, name: d.name, creator: d.creator?.name || '', playing: d.playing || 0, visits: d.visits || 0,
          favorites: d.favoritedCount || 0, upVotes: v.upVotes || 0, downVotes: v.downVotes || 0, updated: d.updated,
          thumbnails: (th.data.find(x => x.universeId === d.id)?.thumbnails || []).filter(t => t.state === 'Completed').map(t => t.imageUrl) });
      });
    }
    return out;
  }
  async function loadGroup() {
    const id = C.studio?.group?.id; if (!id) return;
    try {
      const [info, ico] = await Promise.all([rj(`https://groups.roproxy.com/v1/groups/${id}`), rj(`https://thumbnails.roproxy.com/v1/groups/icons?groupIds=${id}&size=150x150&format=Png&isCircular=false`).catch(() => ({ data: [] }))]);
      groupInfo = { members: info.memberCount, icon: /^https:\/\/[a-z0-9.-]*rbxcdn\.com\//i.test(ico.data?.[0]?.imageUrl || '') ? ico.data[0].imageUrl : '' };
      renderStudio();
    } catch {}
  }

  /* ---------------- interactions ---------------- */
  function wire() {
    const nav = $('#nav');
    const bar = $('.progress span');
    const onScroll = () => {
      nav.classList.toggle('solid', scrollY > 30);
      const h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
    };
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    $('.menu-btn').onclick = () => { const o = nav.classList.toggle('open'); $('.menu-btn').setAttribute('aria-expanded', o); };
    $$('.nav-links a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
    // active link
    const links = $$('.nav-links a');
    const spy = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + (e.target.classList.contains('hero') ? 'top' : e.target.id))); }), { rootMargin: '-45% 0px -50% 0px' });
    ['work', 'games', 'studio', 'gallery', 'contact'].forEach(id => $('#' + id) && spy.observe($('#' + id)));
    spy.observe($('.hero'));
    // cursor spark
    const sp = $('.spark');
    addEventListener('pointermove', e => { sp.style.setProperty('--x', e.clientX + 'px'); sp.style.setProperty('--y', e.clientY + 'px'); sp.classList.toggle('on', !!e.target.closest('a,button')); }, { passive: true });
    // discord copy
    $$('[data-copy-discord]').forEach(b => b.onclick = async () => {
      const d = C.profile?.discord || '';
      try { await navigator.clipboard.writeText(d); toast(`Copied Discord: ${d}`); } catch { toast(`Discord: ${d}`); }
    });
    $('[data-games-sort]').onchange = renderGames;
  }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  const observe = () => $$('.reveal:not(.in)').forEach(el => io.observe(el));

  /* ---------------- boot ---------------- */
  (async () => {
    wire();
    try {
      C = await (await fetch('content.json', { cache: 'no-cache' })).json();
      // ?draft = preview unsaved changes from the editor (same browser only)
      if (/[?&]draft\b/.test(location.search)) { try { const d = JSON.parse(localStorage.getItem('sharkdev-portfolio-draft') || 'null'); if (d) C = d; } catch {} }
    }
    catch { document.body.insertAdjacentHTML('afterbegin', '<p style="position:fixed;z-index:999;inset:auto 0 0;padding:14px;background:#f34b3f;text-align:center">Could not load content.json. Open the site through a web server (Cloudflare, or the preview command in README.md), not by double-clicking.</p>'); return; }
    try { games = (await (await fetch('data/games.json', { cache: 'no-cache' })).json()).games || []; } catch {}
    renderProfile(); renderStats(); renderProjects(); renderGames(); renderStudio(); renderGallery(); renderServices();
    $('[data-games-updated]').textContent = games.length ? 'Saved stats · getting live numbers…' : '';
    observe();
    loadGroup();
    try {
      const live = await liveRoblox();
      if (live && live.length) { games = live; renderGames(); renderStats(); $('[data-games-updated]').textContent = 'Live Roblox game data · updated ' + ago(new Date().toISOString()); }
      else $('[data-games-updated]').textContent = games.length ? 'Saved stats (live numbers unavailable right now)' : '';
    } catch { $('[data-games-updated]').textContent = games.length ? 'Saved stats (live numbers unavailable right now)' : ''; }
  })();
})();
