/* LINCASTLE upgrade layer: Work, Insights, contact form, project modal. */
(function(){
  const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const C = (window.LINCASTLE_CONFIG || {}).company || {};
  const MARK = '<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="14" transform="rotate(45 50 50)" fill="#c8102e"/><g transform="translate(19.5 25.5) scale(.43)"><path fill="#fff" d="M38 10c6-3 15-2 19 1 2 6 1 14 0 22-1 15 0 31 1 46 0 6 1 11-1 15-5 2-13 2-19 0-3-6-2-14-2-21 0-17-1-33-1-49 0-5 0-10 3-14z"/><path fill="#fff" d="M36 88c10-3 24-4 38-4 11 0 22 1 33 4 3 2 4 6 2 9-4 3-10 2-15 2-14 0-28 1-42 3-5 1-11 2-15-1-3-3-4-10-1-13z"/><path fill="#c8102e" opacity=".35" d="M44 20c1 18 0 40 1 62l-2 0c-1-22 0-44 0-62z M50 16c1 22 1 46 2 70l-1.6 0c-1-24-1-48-1.4-70z"/><path fill="#c8102e" opacity=".3" d="M56 92c14-1 30-1 46 1l0 1.6c-16-1.6-32-1.6-46-1z"/><circle cx="113" cy="86" r="2.4" fill="#fff"/><circle cx="117" cy="92" r="1.5" fill="#fff"/></g></svg>';
  const statusLabel = { completed: 'Completed', ongoing: 'In progress', live: 'Live' };
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  $('#wa').innerHTML = icon('wa');
  $('#wa').href = C.whatsapp + '?text=' + encodeURIComponent('Hello LINCASTLE TECHNOLOGIES, I would like to enquire about your services.');

  /* contact list */
  $('#contacts').innerHTML = `
    <a href="${C.phoneHref}">${icon('phone')}<span><small>Call</small>${esc(C.phone)}</span></a>
    <a href="${C.whatsapp}" target="_blank" rel="noopener">${icon('wa')}<span><small>WhatsApp</small>Chat with us now</span></a>
    <a href="mailto:${esc(C.email)}">${icon('mail')}<span><small>Email</small>${esc(C.email)}</span></a>
    <div>${icon('pin')}<span><small>Office</small>${esc(C.office)}</span></div>
    <div>${icon('clock')}<span><small>Hours</small>${esc(C.hours)}</span></div>`;

  /* service options: the eight capabilities + smart solutions */
  const caps = $$('#services .svc h3').map(h => h.textContent.trim());
  const smart = ['Smart Solar & Energy', 'Vehicle & Fleet Tracking', 'Smart Home Automation', 'Smart Agriculture & Poultry Automation', 'Electric Fence & Perimeter Security'];
  $('#f-service').innerHTML = '<option value="">Select a service…</option>' +
    `<optgroup label="Capabilities">${caps.map(c => `<option>${esc(c)}</option>`).join('')}</optgroup>` +
    `<optgroup label="Smart solutions">${smart.map(c => `<option>${esc(c)}</option>`).join('')}</optgroup>` +
    '<option>Something else</option>';

  /* modal */
  const modal = $('#modal'); let lastFocus;
  const openModal = html => { lastFocus = document.activeElement; $('#mbody').innerHTML = html; modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; $('.modal-x button').focus(); };
  const closeModal = () => {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = '';
    if (location.hash.startsWith('#project-')) history.replaceState(null, '', location.pathname + location.search);
    lastFocus?.focus?.();
  };
  modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeModal(); });

  const cover = (url, badge) => `<div class="wcover">${badge || ''}<div class="gen">${MARK}</div>${safeUrl(url) ? `<img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>`;
  const badge = s => `<span class="wbadge ${esc(s)}">${statusLabel[s] || esc(s)}</span>`;

  /* work */
  let projects = [];
  function renderWork(f){
    const list = projects.filter(p => f === 'all' || p.division === f || p.category === f);
    $('#workgrid').innerHTML = list.length ? list.map(p => `
      <button class="wcard" data-project="${esc(p.slug)}">
        ${cover(p.cover_url, badge(p.status))}
        <div class="wbody"><div class="wmeta">${esc(p.category || '')}${p.year ? ' · ' + esc(p.year) : ''}</div>
          <h3>${esc(p.title)}</h3><p>${esc(p.summary || '')}</p>
          <div class="chips">${(p.tags || []).slice(0, 4).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
      </button>`).join('') : '<div class="empty">No projects in this category yet.</div>';
  }
  function projectModal(slug){
    const p = projects.find(x => x.slug === slug); if (!p) return;
    history.replaceState(null, '', '#project-' + p.slug);
    openModal(`${cover(p.cover_url, badge(p.status))}
      <div class="wmeta">${esc(p.category || '')}${p.year ? ' · ' + esc(p.year) : ''}</div>
      <h2 id="m-title">${esc(p.title)}</h2>
      <p class="client"><b>Client:</b> ${esc(p.client || '—')}</p>
      ${(p.metrics || []).length ? `<div class="metrics">${p.metrics.map(m => `<div><b>${esc(m.value)}</b><span>${esc(m.label)}</span></div>`).join('')}</div>` : ''}
      <div class="prose">${md(p.body || p.summary)}</div>
      <div class="chips" style="margin:1.8rem 0 2.2rem">${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
      <a class="btn btn-solid" href="#contact" data-close>Discuss a similar project →</a>`);
  }
  document.addEventListener('click', e => { const c = e.target.closest('[data-project]'); if (c) projectModal(c.dataset.project); });

  LDB.projects().then(list => {
    projects = list;
    const cats = [...new Set(list.map(p => p.category).filter(Boolean))];
    const fs = [['all', 'All work'], ['cyber', 'Cybersecurity'], ['smart', 'Technology & Smart Systems'], ...cats.map(c => [c, c])];
    $('#filters').innerHTML = fs.map(([v, l], i) => `<button class="filter" aria-pressed="${i === 0}" data-f="${esc(v)}">${esc(l)}</button>`).join('');
    $$('.filter').forEach(b => b.onclick = () => { $$('.filter').forEach(x => x.setAttribute('aria-pressed', x === b)); renderWork(b.dataset.f); });
    renderWork('all');
    const m = location.hash.match(/^#project-(.+)$/); if (m) projectModal(decodeURIComponent(m[1]));
  });

  /* insights */
  LDB.posts().then(list => {
    $('#postgrid').innerHTML = list.length ? list.slice(0, 3).map(p => `
      <a class="pcard" href="post.html?slug=${encodeURIComponent(p.slug)}">
        ${cover(p.cover_url)}
        <div class="pbody"><div class="pdate">${fmtDate(p.published_at)}</div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt || '')}</p>
        <div class="chips">${(p.tags || []).slice(0, 3).map(t => `<span>${esc(t)}</span>`).join('')}</div></div>
      </a>`).join('') : '<div class="empty" style="border-color:var(--border-light);color:var(--muted-light)">New articles are on the way.</div>';
  });

  /* lead form */
  const form = $('#leadform'), box = $('#f-msg-box'), btn = $('#f-submit'), t0 = Date.now();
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

  /* new sections join the original reveal animation */
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } }), { threshold: .12 });
  $$('#work .reveal, #insights .reveal, #contact .reveal').forEach(el => io2.observe(el));
})();
