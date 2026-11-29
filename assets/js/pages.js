window.Pages = (function(){
  const $ = s => document.querySelector(s);
  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
  const MARK = '<svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="14" transform="rotate(45 50 50)" fill="#c8102e"/><g transform="translate(19.5 25.5) scale(.43)"><path fill="#fff" d="M38 10c6-3 15-2 19 1 2 6 1 14 0 22-1 15 0 31 1 46 0 6 1 11-1 15-5 2-13 2-19 0-3-6-2-14-2-21 0-17-1-33-1-49 0-5 0-10 3-14z"/><path fill="#fff" d="M36 88c10-3 24-4 38-4 11 0 22 1 33 4 3 2 4 6 2 9-4 3-10 2-15 2-14 0-28 1-42 3-5 1-11 2-15-1-3-3-4-10-1-13z"/><path fill="#c8102e" opacity=".35" d="M44 20c1 18 0 40 1 62l-2 0c-1-22 0-44 0-62z M50 16c1 22 1 46 2 70l-1.6 0c-1-24-1-48-1.4-70z"/><path fill="#c8102e" opacity=".3" d="M56 92c14-1 30-1 46 1l0 1.6c-16-1.6-32-1.6-46-1z"/><circle cx="113" cy="86" r="2.4" fill="#fff"/><circle cx="117" cy="92" r="1.5" fill="#fff"/></g></svg>';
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
