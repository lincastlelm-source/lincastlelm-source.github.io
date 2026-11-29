(function(){
  const $ = (s, r=document) => r.querySelector(s), $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const app = $('#app'), sb = LDB.sb;
  const tpl = id => app.replaceChildren($('#' + id).content.cloneNode(true));
  let toastT;
  const toast = (m, err) => { const t = $('#toast'); t.textContent = m; t.className = 'toast show' + (err ? ' err' : ''); clearTimeout(toastT); toastT = setTimeout(() => t.className = 'toast', 3200); };
  const fail = (e, what) => { console.error(e); toast((what ? what + ': ' : '') + (e?.message || 'Something went wrong'), true); };
  const slugify = s => String(s||'').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
  const ago = d => { const s = (Date.now() - new Date(d)) / 1000; return s < 60 ? 'just now' : s < 3600 ? Math.floor(s/60) + 'm ago' : s < 86400 ? Math.floor(s/3600) + 'h ago' : s < 604800 ? Math.floor(s/86400) + 'd ago' : fmtDate(d); };
  const localDT = d => { const x = d ? new Date(d) : new Date(); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0,16); };
  const busy = async (btn, fn) => { btn.disabled = true; try { return await fn(); } finally { btn.disabled = false; } };

  if (!sb) return tpl('t-setup');

  /* ---------------- auth ---------------- */
  let user = null, view = 'overview';
  sb.auth.onAuthStateChange(async (ev, session) => {
    if (ev === 'PASSWORD_RECOVERY') {
      const pw = prompt('Enter a new password (min 10 characters):');
      if (pw && pw.length >= 10) { const { error } = await sb.auth.updateUser({ password: pw }); error ? fail(error) : toast('Password updated'); }
    }
    if (ev === 'SIGNED_OUT') { user = null; login(); }
  });
  (async () => {
    const { data } = await sb.auth.getSession();
    data.session ? enter(data.session.user) : login();
  })();

  function login(){
    tpl('t-login');
    const f = $('#login'), m = $('#lmsg');
    f.onsubmit = async e => {
      e.preventDefault(); m.className = 'msg'; m.textContent = 'Signing in…';
      const fd = new FormData(f);
      const { data, error } = await sb.auth.signInWithPassword({ email: fd.get('email').trim(), password: fd.get('password') });
      if (error) { m.className = 'msg err'; m.textContent = error.message; return; }
      enter(data.user);
    };
    $('#forgot').onclick = async () => {
      const email = f.email.value.trim(); if (!email) { m.className = 'msg err'; m.textContent = 'Type your email first.'; return; }
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] });
      m.className = 'msg ' + (error ? 'err' : 'ok'); m.textContent = error ? error.message : 'If that account exists, a reset link is on its way.';
    };
  }

  async function enter(u){
    const { data: adm, error } = await sb.from('admins').select('user_id').eq('user_id', u.id).maybeSingle();
    const ok = !!adm;
    if (error || !ok) {
      await sb.auth.signOut();
      login(); const m = $('#lmsg'); m.className = 'msg err';
      m.textContent = error ? 'Database not set up yet — run supabase/schema.sql. (' + error.message + ')' : 'This account is not on the admin list. Add it to public.admins (see README).';
      return;
    }
    user = u; tpl('t-shell'); $('#me').textContent = u.email;
    $('#logout').onclick = () => sb.auth.signOut();
    $$('#snav button').forEach(b => b.onclick = () => go(b.dataset.v));
    go((location.hash.slice(1) || 'overview').split('/')[0]);
    refreshCount();
  }
  async function refreshCount(){
    const { count } = await sb.from('leads').select('id', { count: 'exact', head: true }).eq('status', 'new');
    const p = $('#newcount'); if (p) { p.hidden = !count; p.textContent = count; }
  }
  function go(v){
    view = ['overview','leads','chat','projects','posts','settings'].includes(v) ? v : 'overview';
    history.replaceState(null, '', '#' + view);
    $$('#snav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
    ({ overview, leads, chat, projects, posts, settings })[view]();
  }
  const V = html => { $('#view').innerHTML = html; scrollTo(0,0); };

  /* ---------------- overview ---------------- */
  async function overview(){
    V('<div class="top"><div><h1>Overview</h1><div class="sub">Welcome back.</div></div></div><div class="stats" id="st"></div><h3 style="margin:10px 0 12px">Latest enquiries</h3><div id="ll"></div>');
    const c = async (t, f) => { let q = sb.from(t).select('id', { count: 'exact', head: true }); if (f) q = f(q); return (await q).count ?? 0; };
    const [nw, all, pr, po] = await Promise.all([c('leads', q => q.eq('status','new')), c('leads'), c('projects', q => q.eq('published', true)), c('posts', q => q.eq('published', true))]);
    $('#st').innerHTML = [['New enquiries', nw, 'hot'], ['All enquiries', all], ['Published projects', pr], ['Published insights', po]]
      .map(([l,n,h]) => `<div class="card stat ${h||''}"><b>${n}</b><span>${l}</span></div>`).join('');
    const { data, error } = await sb.from('leads').select('*').order('created_at', { ascending: false }).limit(6);
    if (error) return fail(error);
    $('#ll').innerHTML = leadTable(data);
    bindLeadRows(data);
  }

  /* ---------------- leads ---------------- */
  const STAT = ['new','contacted','quoted','won','lost','spam'];
  const leadTable = rows => rows.length ? `<table class="tbl"><thead><tr><th>Contact</th><th class="hide-m">Service</th><th>Status</th><th class="hide-m">Received</th></tr></thead><tbody>${rows.map(l => `
    <tr class="click" data-id="${l.id}"><td><div class="t">${esc(l.name)}</div><div class="s">${esc(l.organisation || l.phone || l.email || '')}</div></td>
    <td class="hide-m">${esc(l.service||'—')}<div class="s">${esc(l.location||'')}</div></td><td><span class="st ${l.status}">${l.status}</span></td><td class="hide-m s">${ago(l.created_at)}</td></tr>`).join('')}</tbody></table>`
    : '<div class="empty">No enquiries yet. They’ll appear here the moment someone submits the quote form.</div>';
  const bindLeadRows = rows => $$('tr[data-id]').forEach(tr => tr.onclick = () => leadDetail(rows.find(r => r.id === tr.dataset.id)));

  let lf = { status: '', q: '' };
  async function leads(){
    V(`<div class="top"><div><h1>Enquiries</h1><div class="sub">Quote and contact requests from the website.</div></div>
      <div class="acts"><button class="btn ghost" id="csv">Export CSV</button></div></div>
      <div class="bar"><input id="lq" placeholder="Search name, phone, email, message…" value="${esc(lf.q)}"><select id="ls"><option value="">All statuses</option>${STAT.map(s => `<option ${lf.status===s?'selected':''}>${s}</option>`).join('')}</select></div><div id="lt"><div class="empty">Loading…</div></div>`);
    let rows = [];
    const load = async () => {
      let q = sb.from('leads').select('*').order('created_at', { ascending: false }).limit(500);
      if (lf.status) q = q.eq('status', lf.status);
      const { data, error } = await q; if (error) return fail(error);
      const k = lf.q.toLowerCase();
      rows = k ? data.filter(l => [l.name,l.organisation,l.phone,l.email,l.message,l.service,l.location].join(' ').toLowerCase().includes(k)) : data;
      $('#lt').innerHTML = leadTable(rows); bindLeadRows(rows);
    };
    let deb; $('#lq').oninput = e => { lf.q = e.target.value; clearTimeout(deb); deb = setTimeout(load, 250); };
    $('#ls').onchange = e => { lf.status = e.target.value; load(); };
    $('#csv').onclick = () => {
      const cols = ['created_at','status','name','organisation','phone','email','service','budget','location','message','notes'];
      const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
      const csv = [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\r\n');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })), download: `lincastle-enquiries-${new Date().toISOString().slice(0,10)}.csv` });
      a.click(); URL.revokeObjectURL(a.href);
    };
    load();
  }

  function leadDetail(l){
    const tel = (l.phone||'').replace(/[^\d+]/g,''), waNum = tel.replace(/^\+/,'').replace(/^0/,'255');
    const hi = encodeURIComponent(`Hello ${l.name.split(' ')[0]}, thank you for contacting Lincastle Technologies about ${l.service || 'our services'}. `);
    V(`<div class="top"><div><button class="link" id="back">← Enquiries</button><h1>${esc(l.name)}</h1><div class="sub">Received ${fmtDate(l.created_at)} · ${ago(l.created_at)}</div></div>
      <div class="acts">${tel ? `<a class="btn ghost" href="tel:${esc(tel)}">Call</a><a class="btn" href="https://wa.me/${esc(waNum)}?text=${hi}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${l.email ? `<a class="btn ghost" href="mailto:${esc(l.email)}?subject=${encodeURIComponent('Your enquiry — Lincastle Technologies')}&body=${hi}">Email</a>` : ''}</div></div>
      <div class="lead-d"><div class="card"><dl class="kv">
        <dt>Organisation</dt><dd>${esc(l.organisation||'—')}</dd><dt>Phone</dt><dd>${esc(l.phone||'—')}</dd><dt>Email</dt><dd>${esc(l.email||'—')}</dd>
        <dt>Service</dt><dd>${esc(l.service||'—')}</dd><dt>Budget</dt><dd>${esc(l.budget||'—')}</dd><dt>Location</dt><dd>${esc(l.location||'—')}</dd><dt>Source</dt><dd>${esc(l.source||'')}</dd></dl>
        <div class="msgbox">${esc(l.message)}</div></div>
      <div class="card"><label>Status<select id="ls">${STAT.map(s => `<option ${l.status===s?'selected':''}>${s}</option>`).join('')}</select></label>
        <label>Internal notes<textarea id="ln" placeholder="Call notes, quotation sent, next step…">${esc(l.notes||'')}</textarea></label>
        <button class="btn" id="save">Save</button><button class="btn danger" id="del">Delete enquiry</button></div></div>`);
    $('#back').onclick = () => go('leads');
    $('#save').onclick = e => busy(e.target, async () => {
      const { error } = await sb.from('leads').update({ status: $('#ls').value, notes: $('#ln').value || null }).eq('id', l.id);
      if (error) return fail(error, 'Save failed'); l.status = $('#ls').value; l.notes = $('#ln').value; toast('Saved'); refreshCount();
    });
    $('#del').onclick = e => { if (!confirm('Delete this enquiry permanently?')) return; busy(e.target, async () => {
      const { error } = await sb.from('leads').delete().eq('id', l.id); if (error) return fail(error); toast('Deleted'); refreshCount(); go('leads'); }); };
  }

  /* ---------------- chat questions ---------------- */
  let cf = 'unanswered';
  async function chat(){
    V(`<div class="top"><div><h1>Chat questions</h1><div class="sub">What visitors asked the website assistant. Unanswered ones show where to add new answers.</div></div></div>
      <div class="bar"><select id="cfs"><option value="unanswered" ${cf==='unanswered'?'selected':''}>Unanswered only</option><option value="handoff" ${cf==='handoff'?'selected':''}>Sent to WhatsApp</option><option value="all" ${cf==='all'?'selected':''}>All questions</option></select></div><div id="ct"><div class="empty">Loading…</div></div>`);
    $('#cfs').onchange = e => { cf = e.target.value; chat(); };
    let q = sb.from('chat_questions').select('*').order('created_at', { ascending: false }).limit(300);
    if (cf === 'unanswered') q = q.eq('answered', false); else if (cf === 'handoff') q = q.eq('handoff', true);
    const { data, error } = await q; if (error) return fail(error);
    $('#ct').innerHTML = data.length ? `<table class="tbl"><thead><tr><th>Question</th><th>Result</th><th class="hide-m">When</th><th></th></tr></thead><tbody>${data.map(r => `
      <tr><td>${esc(r.question)}</td><td><span class="st ${r.handoff ? 'won' : r.answered ? 'quoted' : 'new'}">${r.handoff ? 'WhatsApp' : r.answered ? 'Answered' : 'Unanswered'}</span></td><td class="hide-m s">${ago(r.created_at)}</td>
      <td><button class="btn danger sm" data-del="${r.id}">Delete</button></td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">Nothing here yet.</div>';
    $$('[data-del]').forEach(b => b.onclick = () => busy(b, async () => { const { error } = await sb.from('chat_questions').delete().eq('id', b.dataset.del); if (error) return fail(error); b.closest('tr').remove(); toast('Deleted'); }));
  }

  /* ---------------- content lists ---------------- */
  async function projects(){
    V(`<div class="top"><div><h1>Projects</h1><div class="sub">Portfolio and case studies shown on the website.</div></div><div class="acts"><button class="btn" id="new">+ New project</button></div></div><div id="pl"><div class="empty">Loading…</div></div>`);
    $('#new').onclick = () => editor('projects', {});
    const { data, error } = await sb.from('projects').select('*').order('sort_order').order('created_at', { ascending: false });
    if (error) return fail(error);
    $('#pl').innerHTML = data.length ? `<table class="tbl"><thead><tr><th>Project</th><th class="hide-m">Category</th><th>Status</th><th>Visibility</th><th class="hide-m">Order</th></tr></thead><tbody>${data.map(p => `
      <tr class="click" data-id="${p.id}"><td><div class="t">${p.featured ? '★ ' : ''}${esc(p.title)}</div><div class="s">${esc(p.client||'')}</div></td><td class="hide-m">${esc(p.category||'')}<div class="s">${p.division === 'cyber' ? 'Cybersecurity' : 'Smart Technology'} · ${esc(p.year||'')}</div></td>
      <td><span class="st ${p.status}">${p.status}</span></td><td><span class="st ${p.published?'pub':'draft'}">${p.published?'Published':'Draft'}</span></td><td class="hide-m s">${p.sort_order}</td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">No projects yet. Create one, or import the starter content from Settings.</div>';
    $$('tr[data-id]').forEach(tr => tr.onclick = () => editor('projects', data.find(p => p.id === tr.dataset.id)));
  }
  async function posts(){
    V(`<div class="top"><div><h1>Insights</h1><div class="sub">Articles published on the website.</div></div><div class="acts"><button class="btn" id="new">+ New article</button></div></div><div id="pl"><div class="empty">Loading…</div></div>`);
    $('#new').onclick = () => editor('posts', {});
    const { data, error } = await sb.from('posts').select('*').order('published_at', { ascending: false, nullsFirst: true });
    if (error) return fail(error);
    const vis = p => !p.published ? ['draft','Draft'] : new Date(p.published_at) > new Date() ? ['contacted','Scheduled'] : ['pub','Published'];
    $('#pl').innerHTML = data.length ? `<table class="tbl"><thead><tr><th>Title</th><th>Visibility</th><th class="hide-m">Date</th></tr></thead><tbody>${data.map(p => `
      <tr class="click" data-id="${p.id}"><td><div class="t">${esc(p.title)}</div><div class="s">${esc((p.tags||[]).join(', '))}</div></td><td><span class="st ${vis(p)[0]}">${vis(p)[1]}</span></td><td class="hide-m s">${fmtDate(p.published_at)}</td></tr>`).join('')}</tbody></table>`
      : '<div class="empty">No articles yet. Write one, or import the starter content from Settings.</div>';
    $$('tr[data-id]').forEach(tr => tr.onclick = () => editor('posts', data.find(p => p.id === tr.dataset.id)));
  }

  /* ---------------- editor (projects + posts) ---------------- */
  const CATS = ['Security Assessment','Penetration Testing','Policies & Governance','Security Operations','CCTV & Surveillance','Smart Home','Fleet Tracking','Solar & Energy','Agriculture & Poultry','IoT & Automation','Web & Digital','Software','Training'];
  function editor(table, r){
    const P = table === 'projects', isNew = !r.id;
    V(`<div class="top"><div><button class="link" id="back">← ${P ? 'Projects' : 'Insights'}</button><h1>${isNew ? (P ? 'New project' : 'New article') : esc(r.title)}</h1></div>
      <div class="acts">${!isNew ? `<a class="btn ghost" target="_blank" rel="noopener" href="../${P ? '#project/' + esc(r.slug) : 'post.html?slug=' + esc(r.slug)}">View on site</a><button class="btn danger" id="del">Delete</button>` : ''}<button class="btn" id="save">Save</button></div></div>
      <div class="ed"><form class="card" id="ef" onsubmit="return false">
        <label>Title<input name="title" required value="${esc(r.title)}"></label>
        <label>URL slug <span class="hint">lowercase-with-hyphens · auto-filled from title</span><input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" value="${esc(r.slug)}"></label>
        ${P ? `<div class="grid2"><label>Client<input name="client" value="${esc(r.client)}" placeholder="Client name, or e.g. 'Retail group (under NDA)'"></label>
          <label>Category<input name="category" list="cats" value="${esc(r.category)}"><datalist id="cats">${CATS.map(c => `<option>${esc(c)}</option>`).join('')}</datalist></label></div>
          <div class="grid3"><label>Division<select name="division"><option value="smart" ${r.division!=='cyber'?'selected':''}>Smart Technology</option><option value="cyber" ${r.division==='cyber'?'selected':''}>Cybersecurity</option></select></label>
          <label>Year<input name="year" type="number" min="2000" max="2100" value="${esc(r.year ?? new Date().getFullYear())}"></label>
          <label>Status<select name="status">${['completed','ongoing','live'].map(s => `<option ${r.status===s?'selected':''}>${s}</option>`).join('')}</select></label></div>
          <label>Summary <span class="hint">1–2 sentences shown on the card</span><textarea name="summary" style="min-height:80px;font-family:inherit">${esc(r.summary)}</textarea></label>`
        : `<label>Excerpt <span class="hint">shown on cards and in search results</span><textarea name="excerpt" style="min-height:80px;font-family:inherit">${esc(r.excerpt)}</textarea></label>`}
        <label>Body <span class="hint">Markdown: ## Heading, **bold**, - list, [link](https://…)</span><textarea name="body" style="min-height:300px">${esc(r.body)}</textarea></label>
        <label>Tags <span class="hint">comma-separated</span><input name="tags" value="${esc((r.tags||[]).join(', '))}"></label>
        ${P ? `<label>Key figures <span class="hint">one per line: value | label — e.g. 34 | Cameras assessed</span><textarea name="metrics" style="min-height:80px">${esc((r.metrics||[]).map(m => m.value + ' | ' + m.label).join('\n'))}</textarea></label>` : ''}
        <label>Cover image URL<input name="cover_url" value="${esc(r.cover_url)}" placeholder="Upload below or paste an https:// link"></label>
        <label>Upload cover <span class="hint">JPG/PNG/WebP, max 5 MB</span><input type="file" id="up" accept="image/jpeg,image/png,image/webp"></label>
        ${P ? `<div class="grid3"><label class="chk"><input type="checkbox" name="published" ${r.published?'checked':''}> Published</label><label class="chk"><input type="checkbox" name="featured" ${r.featured?'checked':''}> Featured</label><label>Sort order<input name="sort_order" type="number" value="${esc(r.sort_order ?? 100)}"></label></div>`
          : `<div class="grid2"><label class="chk"><input type="checkbox" name="published" ${r.published?'checked':''}> Published</label><label>Publish date<input name="published_at" type="datetime-local" value="${localDT(r.published_at)}"></label></div>`}
      </form>
      <div class="card"><div class="cover-prev" id="cp">No cover — a branded graphic is used</div><div class="preview" id="pv"></div></div></div>`);
    const f = $('#ef'), pv = () => { $('#pv').innerHTML = md(f.body.value || '*Preview appears here.*'); const u = safeUrl(f.cover_url.value); $('#cp').style.backgroundImage = u ? `url("${u.replace(/"/g,'')}")` : ''; $('#cp').textContent = u ? '' : 'No cover — a branded graphic is used'; };
    let slugTouched = !isNew;
    f.slug.oninput = () => slugTouched = true;
    f.title.oninput = () => { if (!slugTouched) f.slug.value = slugify(f.title.value); };
    f.body.oninput = pv; f.cover_url.oninput = pv; pv();
    $('#back').onclick = () => go(table);
    $('#up').onchange = async e => {
      const file = e.target.files[0]; if (!file) return;
      if (file.size > 5 * 1024 * 1024) return toast('Image is larger than 5 MB', true);
      toast('Uploading…');
      const path = `${table}/${Date.now()}-${slugify(file.name.replace(/\.[^.]+$/,'')) || 'image'}.${(file.name.split('.').pop()||'jpg').toLowerCase()}`;
      const { error } = await sb.storage.from('media').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
      if (error) return fail(error, 'Upload failed');
      f.cover_url.value = sb.storage.from('media').getPublicUrl(path).data.publicUrl; pv(); toast('Image uploaded — remember to Save');
    };
    $('#save').onclick = e => busy(e.target, async () => {
      if (!f.title.value.trim()) return toast('Title is required', true);
      if (!f.slug.value) f.slug.value = slugify(f.title.value);
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.slug.value)) return toast('Slug may only contain lowercase letters, numbers and single hyphens', true);
      const cu = f.cover_url.value.trim(); if (cu && !/^https:\/\//.test(cu)) return toast('Cover URL must start with https://', true);
      const row = { title: f.title.value.trim(), slug: f.slug.value, body: f.body.value, cover_url: cu || null, published: f.published.checked,
        tags: f.tags.value.split(',').map(t => t.trim()).filter(Boolean) };
      if (P) Object.assign(row, { client: f.client.value.trim() || null, category: f.category.value.trim() || null, division: f.division.value,
        year: f.year.value ? +f.year.value : null, status: f.status.value, summary: f.summary.value.trim() || null, featured: f.featured.checked,
        sort_order: +f.sort_order.value || 100,
        metrics: f.metrics.value.split('\n').map(l => l.split('|').map(x => x.trim())).filter(a => a[0] && a[1]).map(([value,label]) => ({ value, label })) });
      else Object.assign(row, { excerpt: f.excerpt.value.trim() || null, published_at: f.published_at.value ? new Date(f.published_at.value).toISOString() : (row.published ? new Date().toISOString() : null) });
      const q = isNew ? sb.from(table).insert(row).select().single() : sb.from(table).update(row).eq('id', r.id).select().single();
      const { data, error } = await q;
      if (error) return fail(error, error.code === '23505' ? 'That slug is already used' : 'Save failed');
      toast('Saved'); editor(table, data);
    });
    if (!isNew) $('#del').onclick = e => { if (!confirm(`Delete "${r.title}" permanently?`)) return; busy(e.target, async () => {
      const { error } = await sb.from(table).delete().eq('id', r.id); if (error) return fail(error); toast('Deleted'); go(table); }); };
  }

  /* ---------------- settings ---------------- */
  function settings(){
    const ref = (LINCASTLE_CONFIG.SUPABASE_URL.match(/https:\/\/([^.]+)\./) || [])[1];
    V(`<div class="top"><div><h1>Settings</h1><div class="sub">Account, content and database.</div></div></div>
      <div class="grid2">
        <div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Starter content</h3><p class="hint" style="font-size:14px">Load the Lincastle projects and insights from <code>data/seed.json</code> into the database. Existing items with the same slug are updated; nothing is deleted.</p><button class="btn" id="imp">Import starter content</button></div>
        <div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Change password</h3><input type="password" id="pw1" placeholder="New password (min 10 characters)" autocomplete="new-password"><input type="password" id="pw2" placeholder="Repeat new password" autocomplete="new-password"><button class="btn" id="pw">Update password</button></div>
        <div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Database</h3><p class="hint" style="font-size:14px">Manage users, backups and storage in Supabase.</p>${ref ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://supabase.com/dashboard/project/${esc(ref)}">Open Supabase dashboard</a>` : ''}</div>
        <div class="card" style="display:flex;flex-direction:column;gap:12px"><h3>Website</h3><p class="hint" style="font-size:14px">Contact details and the Supabase keys live in <code>assets/js/config.js</code>. Services are in <code>assets/js/services.js</code>.</p><a class="btn ghost" href="../" target="_blank" rel="noopener">Open website</a></div>
      </div>`);
    $('#imp').onclick = e => busy(e.target, async () => {
      const d = await fetch('../data/seed.json', { cache: 'no-store' }).then(r => r.json());
      const p = d.projects.map(x => ({ ...x, cover_url: x.cover_url || null })), q = d.posts.map(x => ({ ...x, cover_url: x.cover_url || null }));
      const r1 = await sb.from('projects').upsert(p, { onConflict: 'slug' }); if (r1.error) return fail(r1.error, 'Projects');
      const r2 = await sb.from('posts').upsert(q, { onConflict: 'slug' }); if (r2.error) return fail(r2.error, 'Insights');
      toast(`Imported ${p.length} projects and ${q.length} insights`);
    });
    $('#pw').onclick = e => busy(e.target, async () => {
      const a = $('#pw1').value, b = $('#pw2').value;
      if (a.length < 10) return toast('Use at least 10 characters', true);
      if (a !== b) return toast('Passwords don’t match', true);
      const { error } = await sb.auth.updateUser({ password: a }); if (error) return fail(error); $('#pw1').value = $('#pw2').value = ''; toast('Password updated');
    });
  }
})();
