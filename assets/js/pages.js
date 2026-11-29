window.Pages = (function(){
  const $ = s => document.querySelector(s);
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  const MARK = '<svg viewBox="0 0 100 100" fill="none" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="14" transform="rotate(45 50 50)" fill="#c8102e"/><path d="M59 30 L40 70 L44 72 L50 56 L62 60 L64 55 L52 51 L62 33 Z" fill="#fff"/></svg>';
  const cover = u => `<div class="wcover"><div class="gen">${MARK}</div>${safeUrl(u) ? `<img src="${esc(u)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</div>`;
  return {
    async list(){
      const list = await LDB.posts();
      $('#list').innerHTML = list.length ? list.map(p => `<a class="pcard" href="post.html?slug=${encodeURIComponent(p.slug)}">${cover(p.cover_url)}<div class="pbody"><div class="pdate">${fmtDate(p.published_at)}</div><h3>${esc(p.title)}</h3><p>${esc(p.excerpt || '')}</p><div class="chips">${(p.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div></div></a>`).join('') : '<div class="empty" style="border-color:var(--border-light);color:var(--muted-light)">New articles are on the way.</div>';
    },
    async post(){
      const slug = new URLSearchParams(location.search).get('slug') || '';
      const p = slug && await LDB.post(slug);
      if (!p){ $('#p-title').textContent = 'Article not found'; $('#p-body').innerHTML = '<p><a href="insights.html">Browse all insights →</a></p>'; return; }
      document.title = p.title + ' — LINCASTLE TECHNOLOGIES';
      document.querySelector('meta[name="description"]').content = p.excerpt || p.title;
      $('#p-title').textContent = p.title;
      $('#p-meta').textContent = [fmtDate(p.published_at), ...(p.tags || [])].filter(Boolean).join('  ·  ');
      $('#p-body').innerHTML = (safeUrl(p.cover_url) ? `<img src="${esc(p.cover_url)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()" style="width:100%;aspect-ratio:16/9;object-fit:cover">` : '') + md(p.body);
    }
  };
})();
