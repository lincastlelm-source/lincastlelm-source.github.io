/* LINCASTLE TECHNOLOGIES — site behaviour shared by every page.
   Each block only runs if its elements exist on the current page. */
(function(){
  const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const C = (window.LINCASTLE_CONFIG || {}).company || {};
  const CAT = window.LC_SERVICES || [];
  const MARK = '<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="14" transform="rotate(45 50 50)" fill="#c8102e"/><g transform="translate(19.5 25.5) scale(.43)"><path fill="#fff" d="M38 10c6-3 15-2 19 1 2 6 1 14 0 22-1 15 0 31 1 46 0 6 1 11-1 15-5 2-13 2-19 0-3-6-2-14-2-21 0-17-1-33-1-49 0-5 0-10 3-14z"/><path fill="#fff" d="M36 88c10-3 24-4 38-4 11 0 22 1 33 4 3 2 4 6 2 9-4 3-10 2-15 2-14 0-28 1-42 3-5 1-11 2-15-1-3-3-4-10-1-13z"/><path fill="#c8102e" opacity=".35" d="M44 20c1 18 0 40 1 62l-2 0c-1-22 0-44 0-62z M50 16c1 22 1 46 2 70l-1.6 0c-1-24-1-48-1.4-70z"/><path fill="#c8102e" opacity=".3" d="M56 92c14-1 30-1 46 1l0 1.6c-16-1.6-32-1.6-46-1z"/><circle cx="113" cy="86" r="2.4" fill="#fff"/><circle cx="117" cy="92" r="1.5" fill="#fff"/></g></svg>';
  const statusLabel = { completed: 'Completed', ongoing: 'In progress', live: 'Live' };
  const root = $('meta[name="site-root"]')?.content || './';
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- navigation ---------- */
  const nav = $('#nav'), burger = $('#burger');
  const onScroll = () => nav && nav.classList.toggle('scrolled', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (burger) burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); document.body.classList.toggle('menu-open', open);
  });
  $$('#navpanel a').forEach(a => a.addEventListener('click', () => { if (nav.classList.contains('open')) burger.click(); }));
  const dd = $('.has-dd');
  if (dd){
    const t = $('.dd-toggle', dd);
    t.addEventListener('keydown', e => { if (e.key === 'ArrowDown'){ e.preventDefault(); dd.classList.add('dd-open'); $('.dd a', dd)?.focus(); } });
    dd.addEventListener('keydown', e => { if (e.key === 'Escape'){ dd.classList.remove('dd-open'); t.focus(); } });
    dd.addEventListener('focusout', e => { if (!dd.contains(e.relatedTarget)) dd.classList.remove('dd-open'); });
  }

  /* ---------- reveal + counters (from the original site) ---------- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach((e, i) => {
    if (e.isIntersecting){ e.target.style.transitionDelay = (i % 4 * 0.07) + 's'; e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.12 }) : null;
  const watch = scope => $$('.reveal:not(.in)', scope).forEach(el => io ? io.observe(el) : el.classList.add('in'));
  watch(document);
  const statIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const el = $('.stat-n', e.target), txt = el.innerHTML, m = txt.match(/^(\d+)/);
    if (m){ const target = +m[1], suffix = txt.slice(m[1].length); let n = 0; const inc = Math.max(1, Math.ceil(target / 40));
      const t = setInterval(() => { n += inc; if (n >= target){ n = target; clearInterval(t); } el.innerHTML = n + suffix; }, 22); }
    statIO.unobserve(e.target);
  }), { threshold: 0.5 }) : null;
  if (statIO) $$('#stats .stat-cell').forEach(el => statIO.observe(el));

  /* ---------- shared bits ---------- */
  const cover = (url, badge) => `<div class="wcover">${badge || ''}<div class="gen">${MARK}</div>${safeUrl(url) ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>`;
  const badge = s => `<span class="wbadge ${esc(s)}">${statusLabel[s] || esc(s)}</span>`;
  const chips = (tags, n) => (tags || []).slice(0, n || 99).map(t => `<span>${esc(t)}</span>`).join('');
  const meta = p => `${esc(p.category || '')}${p.year ? ' · ' + esc(p.year) : ''}`;

  /* ---------- contact details ---------- */
  const contacts = $('#contacts');
  if (contacts) contacts.innerHTML = `
    <a href="${C.phoneHref}">${icon('phone')}<span><small>Call</small>${esc(C.phone)}</span></a>
    <a href="${C.whatsapp}" target="_blank" rel="noopener">${icon('wa')}<span><small>WhatsApp</small>Chat with us now</span></a>
    <a href="mailto:${esc(C.email)}">${icon('mail')}<span><small>Email</small>${esc(C.email)}</span></a>
    <div>${icon('pin')}<span><small>Office</small>${esc(C.office)}</span></div>
    <div>${icon('clock')}<span><small>Hours</small>${esc(C.hours)}</span></div>`;

  /* ---------- work grid (home: limited, work page: all + filters) ---------- */
  const grid = $('#workgrid');
  if (grid){
    const limit = +grid.dataset.limit || 0;
    let projects = [];
    const render = f => {
      let list = projects.filter(p => f === 'all' || p.division === f || p.category === f);
      if (limit) list = [...list].sort((a, b) => (b.featured === true) - (a.featured === true)).slice(0, limit);
      grid.innerHTML = list.length ? list.map(p => `
        <a class="wcard" href="${root}project.html?slug=${encodeURIComponent(p.slug)}">
          ${cover(p.cover_url, badge(p.status))}
          <div class="wbody"><div class="wmeta">${meta(p)}</div><h3>${esc(p.title)}</h3><p>${esc(p.summary || '')}</p>
          <div class="chips">${chips(p.tags, 4)}</div></div>
        </a>`).join('') : '<div class="empty">No projects in this category yet.</div>';
    };
    LDB.projects().then(list => {
      projects = list;
      const fbox = $('#filters');
      if (fbox){
        const cats = [...new Set(list.map(p => p.category).filter(Boolean))];
        const fs = [['all', 'All work'], ['cyber', 'Cybersecurity'], ['smart', 'Technology & Smart Systems'], ...cats.map(c => [c, c])];
        fbox.innerHTML = fs.map(([v, l], i) => `<button class="filter" aria-pressed="${i === 0}" data-f="${esc(v)}">${esc(l)}</button>`).join('');
        $$('.filter', fbox).forEach(b => b.onclick = () => { $$('.filter', fbox).forEach(x => x.setAttribute('aria-pressed', x === b)); render(b.dataset.f); });
      }
      render('all');
    });
  }

  /* ---------- project detail page ---------- */
  if ($('#p-body') && $('body').dataset.page === 'project.html'){
    const slug = new URLSearchParams(location.search).get('slug') || '';
    LDB.projects().then(list => {
      const p = list.find(x => x.slug === slug);
      if (!p){ $('#p-title').textContent = 'Project not found'; $('#p-body').innerHTML = '<p><a href="work.html">Browse all work →</a></p>'; return; }
      document.title = p.title + ' — LINCASTLE TECHNOLOGIES';
      $('#p-title').textContent = p.title; $('#p-sum').textContent = p.summary || '';
      $('#p-meta').innerHTML = `${badge(p.status)}<span>${meta(p)}</span><span><b>Client:</b> ${esc(p.client || '—')}</span>`;
      $('#p-cover').innerHTML = cover(p.cover_url);
      if ((p.metrics || []).length){ const m = $('#p-metrics'); m.hidden = false; m.innerHTML = p.metrics.map(x => `<div><b>${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join(''); }
      $('#p-body').innerHTML = md(p.body || p.summary);
      $('#p-tags').innerHTML = chips(p.tags);
    });
  }

  /* ---------- insights grid + article page ---------- */
  const pgrid = $('#postgrid');
  if (pgrid){
    const limit = +pgrid.dataset.limit || 0;
    LDB.posts().then(list => {
      const l = limit ? list.slice(0, limit) : list;
      pgrid.innerHTML = l.length ? l.map(p => `
        <a class="pcard" href="${root}post.html?slug=${encodeURIComponent(p.slug)}">
          ${cover(p.cover_url)}
          <div class="pbody"><div class="pdate">${fmtDate(p.published_at)}</div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt || '')}</p>
          <div class="chips">${chips(p.tags, 3)}</div></div>
        </a>`).join('') : '<div class="empty" style="border-color:var(--border-light);color:var(--muted-light)">New articles are on the way.</div>';
    });
  }
  if ($('#p-body') && $('body').dataset.page === 'post.html'){
    const slug = new URLSearchParams(location.search).get('slug') || '';
    (slug ? LDB.post(slug) : Promise.resolve(null)).then(p => {
      if (!p){ $('#p-title').textContent = 'Article not found'; $('#p-body').innerHTML = '<p><a href="insights.html">Browse all insights →</a></p>'; return; }
      document.title = p.title + ' — LINCASTLE TECHNOLOGIES';
      const d = $('meta[name="description"]'); if (d) d.content = p.excerpt || p.title;
      $('#p-title').textContent = p.title;
      $('#p-meta').textContent = [fmtDate(p.published_at), ...(p.tags || [])].filter(Boolean).join('  ·  ');
      $('#p-body').innerHTML = (safeUrl(p.cover_url) ? `<img class="post-cover" src="${esc(p.cover_url)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : '') + md(p.body);
    });
  }

  /* ---------- consultation form ---------- */
  const form = $('#leadform');
  if (form){
    const sel = $('#f-service');
    const grp = (g, label) => `<optgroup label="${label}">${CAT.filter(s => s.group === g).map(s => `<option>${esc(s.title)}</option>`).join('')}</optgroup>`;
    sel.innerHTML = '<option value="">Select a service…</option>' + grp('core', 'Core capabilities') + grp('smart', 'Smart solutions') + '<option>Something else</option>';
    const want = new URLSearchParams(location.search).get('service');
    if (want && [...sel.options].some(o => o.value === want)) sel.value = want;
    const box = $('#f-msg-box'), btn = $('#f-submit'), t0 = Date.now();
    const say = (cls, html) => { box.className = 'fmsg ' + cls; box.innerHTML = html; };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const fd = Object.fromEntries(new FormData(form));
      const lead = { name: fd.name.trim(), organisation: fd.organisation.trim() || null, email: fd.email.trim() || null,
        phone: fd.phone.trim() || null, service: fd.service || null, budget: fd.budget || null,
        location: fd.location.trim() || null, message: fd.message.trim(), source: 'website' };
      if (fd.website || Date.now() - t0 < 2500) { say('ok', 'Thank you — we’ll be in touch shortly.'); form.reset(); return; }
      if (lead.name.length < 2) return say('err', 'Please enter your name.');
      if (!lead.email && !lead.phone) return say('err', 'Please give us a phone number or an email so we can reply.');
      if (lead.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(lead.email)) return say('err', 'That email address doesn’t look right.');
      if (!lead.service) return say('err', 'Please choose the service you’re interested in.');
      if (lead.message.length < 5) return say('err', 'Please tell us a little about what you need.');
      if (!$('#f-consent').checked) return say('err', 'Please tick the consent box so we can use your details to reply.');
      try { if (Date.now() - (+localStorage.getItem('lc_last_lead') || 0) < 60000) return say('err', 'You’ve just sent a request — please wait a minute before sending another.'); } catch (_) {}
      btn.disabled = true; btn.style.opacity = .7; say('', '');
      try {
        await LDB.submitLead(lead);
        try { localStorage.setItem('lc_last_lead', Date.now()); } catch (_) {}
        form.reset();
        say('ok', `<b>Request received.</b> Thank you, ${esc(lead.name.split(' ')[0])} — we’ll contact you within one working day. For anything urgent, <a href="${C.whatsapp}" target="_blank" rel="noopener">WhatsApp us</a>.`);
      } catch (err) {
        const text = encodeURIComponent(`Hello LINCASTLE TECHNOLOGIES,\n\nName: ${lead.name}\nService: ${lead.service}\n${lead.location ? 'Location: ' + lead.location + '\n' : ''}\n${lead.message}`);
        say(err.offline ? 'ok' : 'err', `${err.offline ? 'Almost there —' : 'We couldn’t save your request online.'} <a href="${C.whatsapp}?text=${text}" target="_blank" rel="noopener">Send it on WhatsApp</a> or email <a href="mailto:${esc(C.email)}?subject=${encodeURIComponent('Consultation request: ' + lead.service)}&body=${text}">${esc(C.email)}</a>.`);
        if (!err.offline) console.error(err);
      } finally { btn.disabled = false; btn.style.opacity = 1; }
    });
  }

  /* ---------- FAQ: one open at a time ---------- */
  $$('.faq-list').forEach(list => list.addEventListener('toggle', e => {
    if (e.target.open) $$('details', list).forEach(d => { if (d !== e.target) d.open = false; });
  }, true));
})();
