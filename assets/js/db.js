/* Data layer: Supabase when configured, otherwise data/seed.json (read-only fallback). */
(function(){
  const cfg = window.LINCASTLE_CONFIG || {};
  const base = document.querySelector('meta[name="site-root"]')?.content || './';
  const live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY && window.supabase);
  const sb = live ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  let seedP = null;
  const seed = () => seedP ||= fetch(base + 'data/seed.json').then(r => r.json()).catch(() => ({projects:[],posts:[]}));

  async function projects(){
    if (sb){
      const { data, error } = await sb.from('projects').select('*').eq('published', true)
        .order('sort_order', {ascending:true}).order('year', {ascending:false});
      if (!error) return data;
      console.warn('Supabase projects failed, using seed', error);
    }
    return (await seed()).projects.filter(p => p.published).sort((a,b) => a.sort_order - b.sort_order);
  }
  async function posts(){
    if (sb){
      const { data, error } = await sb.from('posts').select('id,slug,title,excerpt,tags,cover_url,published_at')
        .eq('published', true).lte('published_at', new Date().toISOString())
        .order('published_at', {ascending:false});
      if (!error) return data;
      console.warn('Supabase posts failed, using seed', error);
    }
    return (await seed()).posts.filter(p => p.published && new Date(p.published_at) <= new Date())
      .sort((a,b) => new Date(b.published_at) - new Date(a.published_at));
  }
  async function post(slug){
    if (sb){
      const { data, error } = await sb.from('posts').select('*').eq('slug', slug).maybeSingle();
      if (!error) return data;
    }
    return (await seed()).posts.find(p => p.slug === slug && p.published) || null;
  }
  async function submitLead(lead){
    if (!sb) throw Object.assign(new Error('offline'), {offline:true});
    const { error } = await sb.from('leads').insert(lead);
    if (error) throw error;
  }
  window.LDB = { live, sb, projects, posts, post, submitLead };
})();

/* Shared helpers */
window.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
window.md = s => {
  const html = window.marked ? window.marked.parse(String(s || ''), {gfm:true, breaks:false}) : '<p>' + esc(s) + '</p>';
  return window.DOMPurify ? DOMPurify.sanitize(html, {ADD_ATTR:['target','rel']}) : esc(s);
};
window.fmtDate = d => d ? new Date(d).toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric'}) : '';
window.safeUrl = u => /^(https?:)?\/\//i.test(u || '') || /^(\.\/|\/|assets\/)/.test(u || '') ? u : '';
