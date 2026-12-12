#!/usr/bin/env python3
"""Build the LINCASTLE TECHNOLOGIES multi-page site.

Run from the repository root:   python3 _build/build.py
It writes the .html pages at the root and in services/. Edit content in
_build/services.py and _build/sections/*.html, never in the generated pages.
"""
import datetime, html, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from services import SERVICES, FAQ_COMMON
from services_sw import SW, HUB as SW_HUB, FAQ_COMMON_SW
from brushL import brush, diamond

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEC = os.path.join(os.path.dirname(__file__), 'sections')
SITE = 'https://lincastle-technologies.co.tz/'
E = html.escape

def sec(name):
    return open(os.path.join(SEC, name + '.html')).read()


# Search titles: lead with the words people type into Google, then the place.
SEO_TITLES = {
  'cybersecurity': 'Cybersecurity & Penetration Testing in Dar es Salaam',
  'managed-it': 'Managed IT Support Services in Dar es Salaam',
  'network-engineering': 'Network Installation & Structured Cabling in Dar es Salaam',
  'smart-surveillance': 'CCTV Installation & Access Control in Dar es Salaam',
  'custom-electronics-iot': 'Custom Electronics & IoT Solutions in Tanzania',
  'software-web-automation': 'Software & Website Development in Dar es Salaam',
  'cloud-backup-recovery': 'Cloud Backup & Disaster Recovery in Tanzania',
  'advisory-training': 'IT Consulting & Cybersecurity Training in Tanzania',
  'smart-solar-energy': 'Solar Installation & Battery Backup in Dar es Salaam',
  'fleet-tracking': 'GPS Vehicle & Fleet Tracking in Tanzania',
  'smart-home-automation': 'Smart Home Automation in Dar es Salaam',
  'smart-agriculture': 'Smart Agriculture & Poultry Automation in Tanzania',
}

CORE = [s for s in SERVICES if s['group'] == 'core']
SMART = [s for s in SERVICES if s['group'] == 'smart']

# ------------------------------------------------------------------ chrome
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,400&family=Archivo:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">')


SOCIAL = [
  ('LinkedIn','https://www.linkedin.com/company/lincastle-technologies/','<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05C20.6 8.65 21 11.2 21 14.5V21h-4v-5.8c0-1.4-.03-3.2-1.95-3.2-1.95 0-2.25 1.52-2.25 3.1V21H9z"/>'),
  ('Facebook','https://www.facebook.com/profile.php?id=61596953136377','<path fill="currentColor" d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v8h4v-8h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z"/>'),
  ('Instagram','https://www.instagram.com/lincastle_technologies/','<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/>'),
  ('X','https://x.com/lincastletechn','<path fill="currentColor" d="M17.8 3h3.1l-6.8 7.8L22 21h-6.3l-4.9-6.4L5.2 21H2.1l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/>'),
  ('TikTok','https://www.tiktok.com/@lincastletechnologies','<path fill="currentColor" d="M16.6 3c.4 2.3 1.8 3.8 4.1 4v3.2c-1.5.1-2.9-.4-4.1-1.2v6.3c0 3.5-2.6 5.7-5.8 5.7A5.6 5.6 0 0 1 5.2 15c0-3.5 3-6 6.6-5.5v3.3c-1.6-.4-3.3.6-3.3 2.2 0 1.4 1.1 2.4 2.4 2.4 1.5 0 2.4-1 2.4-2.8V3z"/>'),
  ('WhatsApp','https://wa.me/255743882882','<path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path fill="currentColor" d="M9 8.2c.3-.4.6-.4.9-.4l.6.1 1 2.2-.6.9c.5 1 1.3 1.8 2.3 2.3l.9-.6 2.2 1-.1.6c0 .3 0 .6-.4.9-1.6 1.4-6.4-2.4-6.8-5-.1-.9-.1-1.6 0-2z"/>'),
  ('Email','mailto:info@lincastle-technologies.co.tz','<g fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></g>'),
]
def socials(cls='socials'):
    out=[]
    for n,u,p in SOCIAL:
        ext='' if u.startswith('mailto:') else ' target="_blank" rel="noopener"'
        out.append(f'<a href="{u}"{ext} title="{n}" aria-label="{n}"><svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true">{p}</svg></a>')
    return f'<div class="{cls}">'+''.join(out)+'</div>'

MAP_URL = 'https://www.google.com/maps/search/?api=1&query=-6.8069394,39.2595406'
_SAME = [u for n, u, p in SOCIAL if u.startswith('https://') and 'wa.me' not in u]
ORG = {
  "@context": "https://schema.org", "@type": "ProfessionalService", "@id": SITE + "#business",
  "name": "LINCASTLE TECHNOLOGIES", "alternateName": ["Lincastle Technologies", "Lincastle"],
  "description": "Cybersecurity, CCTV and access control, managed IT, networking, solar, IoT and software services in Dar es Salaam, Tanzania.",
  "url": SITE, "logo": SITE + "assets/img/og.png", "image": SITE + "assets/img/og.png",
  "telephone": "+255743882882", "email": "info@lincastle-technologies.co.tz", "priceRange": "$$",
  "address": {"@type": "PostalAddress", "streetAddress": "Outbound Road, Magomeni Mapipa (near DAWASA Magomeni)", "addressLocality": "Dar es Salaam",
              "addressRegion": "Dar es Salaam", "addressCountry": "TZ"},
  "geo": {"@type": "GeoCoordinates", "latitude": -6.8069394, "longitude": 39.2595406},
  "hasMap": MAP_URL,
  "areaServed": [{"@type": "City", "name": "Dar es Salaam"}, {"@type": "Country", "name": "Tanzania"}, {"@type": "Place", "name": "East Africa"}],
  "openingHoursSpecification": [{"@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], "opens": "08:00", "closes": "18:00"}],
  "founder": {"@type": "Person", "name": "Luqman S. Mussa", "jobTitle": "Founder & CEO"},
  "knowsLanguage": ["en", "sw"],
  "sameAs": _SAME,
}
def ld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace('</', '<\\/') + '</script>'
ORG_LD = ld(ORG)

def head(title, desc, path, extra='', og_type='website', image='', lang='en'):
    url = SITE + path
    image = image or SITE + 'assets/img/og.png'
    return f'''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="site-root" content="./">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#0a0a0d">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="LINCASTLE TECHNOLOGIES">
<meta property="og:locale" content="{'sw_TZ' if lang == 'sw' else 'en_TZ'}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{E(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="assets/img/logo-mark.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="assets/css/main.css">
<link rel="stylesheet" href="assets/css/upgrade.css">
<link rel="stylesheet" href="assets/css/pages.css">
{ORG_LD}
{extra}</head>
<body data-page="{E(path or 'index.html')}">
<a class="skip" href="#main">Skip to content</a>
'''

def lang_toggle(lang, alt):
    """EN | SW pill. `alt` is the same page in the other language (root-relative)."""
    def opt(code, label, href):
        if code == lang:
            return f'<span class="lt-opt on" aria-current="true" lang="{code}">{label}</span>'
        return f'<a class="lt-opt" href="{href}" hreflang="{code}" lang="{code}" title="{"Soma kwa Kiswahili" if code == "sw" else "Read in English"}">{label}</a>'
    return (f'<div class="lang-toggle{" is-sw" if lang == "sw" else ""}" role="group" aria-label="Language / Lugha">'
            f'<span class="lt-thumb" aria-hidden="true"></span>{opt("en", "EN", alt)}{opt("sw", "SW", alt)}</div>')

def nav(active, lang='en', alt='sw/index.html'):
    def a(href, label, key):
        cur = ' aria-current="page" class="on"' if key == active else ''
        return f'<a href="{href}"{cur}>{label}</a>'
    drop = ''.join(f'<a href="services/{s["slug"]}.html"><span class="dd-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">{s["icon"]}</svg></span>{E(s["title"])}</a>' for s in CORE)
    drop2 = ''.join(f'<a href="services/{s["slug"]}.html"><span class="dd-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">{s["icon"]}</svg></span>{E(s["title"])}</a>' for s in SMART)
    svc_on = ' on' if active == 'services' else ''
    return f'''<nav id="nav">
  <a href="index.html" class="brand" aria-label="LINCASTLE TECHNOLOGIES home">
    {brush('brand-mark')}
    <span class="brand-name">LIN<b>CASTLE</b><small>TECHNOLOGIES</small></span>
  </a>
  <div class="nav-panel" id="navpanel">
    <ul class="nav-links">
      <li>{a('about.html', 'About', 'about')}</li>
      <li class="has-dd">
        <a href="services.html" class="dd-toggle{svc_on}"{' aria-current="page"' if active == 'services' else ''}>Services <span class="chev" aria-hidden="true">▾</span></a>
        <div class="dd" role="menu">
          <div class="dd-col"><span class="dd-h">Core capabilities</span>{drop}</div>
          <div class="dd-col"><span class="dd-h">Smart solutions</span>{drop2}<a class="dd-all" href="services.html">All services →</a></div>
        </div>
      </li>
      <li>{a('work.html', 'Work', 'work')}</li>
      <li>{a('insights.html', 'Insights', 'insights')}</li>
      <li>{a('contact.html', 'Contact', 'contact')}</li>
      <li class="lt-li">{lang_toggle(lang, alt)}</li>
      <li><a href="contact.html#quote" class="nav-cta">Request a Quote</a></li>
    </ul>
  </div>
  <div class="lt-mobile">{lang_toggle(lang, alt)}</div>
  <button class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="navpanel"><span></span><span></span><span></span></button>
</nav>
'''

def footer():
    caps = ''.join(f'<a href="services/{s["slug"]}.html">{E(s["title"].split(" & ")[0])}</a>' for s in CORE[:6])
    return f'''<footer>
  <div class="wrap">
    <div class="foot-top foot-4">
      <div class="foot-brand">
        <a href="index.html" class="brand">{brush('brand-mark')}<span class="brand-name">LIN<b>CASTLE</b><small>TECHNOLOGIES</small></span></a>
        <p>Engineering trust. Securing tomorrow. A multidisciplinary technology firm delivering security, infrastructure, and innovation from Dar es Salaam to the world.</p>
      </div>
      <div class="foot-col"><h5>Services</h5>{caps}<a href="services.html">All services →</a></div>
      <div class="foot-col"><h5>Contact</h5>
        <a href="tel:+255743882882">+255 743 882 882</a>
        <a href="https://wa.me/255743882882" target="_blank" rel="noopener">WhatsApp</a>
        <a href="mailto:info@lincastle-technologies.co.tz">info@lincastle-technologies.co.tz</a>
        <a href="{E(MAP_URL)}" target="_blank" rel="noopener">Outbound Rd, Magomeni Mapipa, Dar es Salaam</a>
      </div>
      <div class="foot-col"><h5>Company</h5>
        <a href="about.html">About</a><a href="about.html#founder">Founder</a><a href="work.html">Work</a><a href="insights.html">Insights</a><a href="contact.html">Contact</a><a href="sw/index.html" hreflang="sw">Kiswahili</a><a href="privacy.html">Privacy notice</a>
      </div>
    </div>
    <div class="foot-bottom">
      <p>© <span id="yr">2026</span> LINCASTLE TECHNOLOGIES. All rights reserved. · Dar es Salaam, Tanzania.</p>
      {socials()}
    </div>
  </div>
</footer>
'''

def tail(extra=''):
    return f'''<div class="modal" id="modal" aria-hidden="true"><div class="modal-bg" data-close></div><div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="m-title"><div class="modal-x"><button data-close aria-label="Close">×</button></div><div class="modal-body" id="mbody"></div></div></div>
<script src="assets/js/config.js"></script>
<script src="assets/vendor/supabase.js"></script>
<script src="assets/vendor/marked.js"></script>
<script src="assets/vendor/purify.js"></script>
<script src="assets/js/icons.js"></script>
<script src="assets/js/db.js"></script>
<script src="assets/js/catalog.js"></script>
<script src="assets/js/app.js"></script>
<script src="assets/js/chat.js"></script>
{extra}</body>
</html>
'''

# ------------------------------------------------------------------ blocks
def page_hero(eyebrow, title_html, intro, crumbs, image='', extra=''):
    bc = '<li><a href="index.html">Home</a></li>' + ''.join(
        f'<li><a href="{h}">{E(l)}</a></li>' if h else f'<li><span aria-current="page">{E(l)}</span></li>' for l, h in crumbs)
    bg = f'<img class="ph-img" src="{E(image)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">' if image else ''
    return f'''<section class="page-hero">
  {bg}<div class="ph-shade"></div><div class="hero-lines"></div>
  {diamond('ph-diamond')}
  <div class="wrap ph-inner">
    <nav class="crumbs" aria-label="Breadcrumb"><ol>{bc}</ol></nav>
    <span class="eyebrow">{E(eyebrow)}</span>
    <h1>{title_html}</h1>
    {f'<p class="ph-intro">{intro}</p>' if intro else ''}
    {extra}
  </div>
</section>
'''

def cta_band(title='Let\'s build something<br><em>worth defending.</em>', body='Tell us what you\'re working toward. Our team will design a path to get you there — securely.', service=''):
    q = f'contact.html?service={E(service)}#quote' if service else 'contact.html#quote'
    return f'''<section id="cta">
  <div class="wrap">
    <h2>{title}</h2>
    <p>{body}</p>
    <div class="hero-actions" style="justify-content:center;">
      <a href="{q}" class="btn btn-white">Request a Quote →</a>
      <a href="https://wa.me/255743882882" target="_blank" rel="noopener" class="btn btn-ghost-white">Chat on WhatsApp</a>
    </div>
  </div>
</section>
'''

def faq_block(items, title='Frequently asked <em>questions.</em>', light=False):
    qs = ''.join(f'<details class="faq-item"{" open" if i == 0 else ""}><summary>{E(q)}<span class="faq-ic" aria-hidden="true"></span></summary><div class="faq-a"><p>{E(a)}</p></div></details>' for i, (q, a) in enumerate(items))
    return f'''<section class="block faq-sec{' faq-light' if light else ''}">
  <div class="wrap faq-grid">
    <div class="reveal"><span class="tag">FAQ</span><h2 class="head">{title}</h2>
      <p class="lead" style="margin-top:1.2rem">Can't find your answer? Ask the assistant in the corner or message Luqman directly on WhatsApp.</p></div>
    <div class="faq-list reveal">{qs}</div>
  </div>
</section>
'''

def svc_card(s, i=None):
    return f'''<a class="svc reveal" href="services/{s['slug']}.html">
        <div class="svc-num">{s['num']}</div>
        <svg class="svc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">{s['icon']}</svg>
        <h3>{E(s['title'])}</h3>
        <p>{E(s['short'])}</p>
        <ul>{''.join(f'<li>{E(t)}</li>' for t in s['tags'])}</ul>
        <span class="svc-more">Learn more →</span>
      </a>'''

def services_grid(head_html=True):
    h = '''<div class="svc-head reveal">
      <div><span class="tag">What We Do</span><h2 class="head">Capabilities engineered<br>for what's <em>in demand.</em></h2></div>
      <p class="lead">Eight core capabilities and four smart solutions, one delivery standard. Whatever the brief, we design it, build it, and keep it running.</p>
    </div>''' if head_html else ''
    return f'''<section id="services" class="block">
  <div class="wrap">
    {h}
    <div class="svc-grid">{''.join(svc_card(s) for s in CORE)}</div>
    <div class="smart-head reveal"><span class="tag">Smart Solutions</span><h3>Connected systems for homes, fleets and farms.</h3></div>
    <div class="smart-grid">{''.join(svc_card(s) for s in SMART)}</div>
  </div>
</section>
'''

def work_section(limit, title=True):
    head_html = '''<div class="work-head reveal">
      <div><span class="tag">Selected Work</span><h2 class="head">Projects, products <em>&amp; research.</em></h2></div>
      <p class="lead">Client engagements, our own products and lab research. Some client names are withheld under confidentiality agreements.</p>
    </div>''' if title else ''
    filters = '' if limit else '<div class="filters" id="filters" role="group" aria-label="Filter projects"></div>'
    more = '<a class="more-link light" href="work.html">See all work →</a>' if limit else ''
    return f'''<section id="work" class="block">
  <div class="wrap">
    {head_html}
    {filters}
    <div class="work-grid" id="workgrid" data-limit="{limit or 0}"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>
    {more}
  </div>
</section>
'''

def insights_section(limit):
    return f'''<section id="insights" class="block">
  <div class="wrap">
    <div class="svc-head reveal">
      <div><span class="tag">Insights</span><h2 class="head">Practical advice<br><em>from the field.</em></h2></div>
      <p class="lead">Plain-language guidance on security, data protection and smart technology for organisations across Tanzania and East Africa.</p>
    </div>
    <div class="post-grid" id="postgrid" data-limit="{limit or 0}"><div class="skel"></div><div class="skel"></div><div class="skel"></div></div>
    {'<a class="more-link" href="insights.html">All insights →</a>' if limit else ''}
  </div>
</section>
'''

def relink(doc, root):
    """Prefix relative href/src values for pages living in a sub-folder."""
    if not root:
        return doc
    def fix(m):
        attr, q, val = m.group(1), m.group(2), m.group(3)
        if re.match(r'^(https?:|mailto:|tel:|#|/|data:|javascript:)', val):
            return m.group(0)
        return f'{attr}={q}{root}{val}{q}'
    doc = re.sub(r'\b(href|src)=(["\'])([^"\']*)\2', fix, doc)
    return doc.replace('<meta name="site-root" content="./">', f'<meta name="site-root" content="{root}">')

def write(path, doc, root=''):
    full = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w').write(relink(doc, root))
    print('  wrote', path)

# ------------------------------------------------------------------ pages
def home():
    hero = sec('hero').replace('href="#contact"', 'href="contact.html#quote"')
    about = sec('about').replace('</div>\n    <div class="about-visual', '<a class="more-link light" href="about.html" style="margin-top:.6rem">More about us →</a>\n    </div>\n    <div class="about-visual', 1)
    body = (nav('home') + '<main id="main">\n' + hero + sec('marquee') + sec('stats') + about + services_grid()
            + work_section(3) + insights_section(3) + cta_band() + '</main>\n' + footer())
    write('index.html', head('LINCASTLE TECHNOLOGIES | Cybersecurity, CCTV & IT Company in Dar es Salaam',
          'LINCASTLE TECHNOLOGIES is an IT and cybersecurity company in Magomeni Mapipa, Dar es Salaam, Tanzania: penetration testing, CCTV and access control, managed IT, networks, solar and software. Free consultation.', '') + body + tail())

def about():
    standards = ''.join(f'<span>{E(x)}</span>' for x in ['ISO/IEC 27001', 'IEC 62676', 'IEC 62443', 'Tanzania PDPA 2022', 'OWASP', 'NIST CSF'])
    std = f'''<section class="block std-sec"><div class="wrap"><div class="reveal" style="max-width:640px"><span class="tag">Standards</span><h2 class="head">Work referenced to <em>recognised standards.</em></h2></div><div class="std-row reveal">{standards}</div></div></section>'''
    body = (nav('about') + '<main id="main">\n'
            + page_hero('About us', 'One standard: <em>do the work properly,</em> and own the outcome.', 'Security, infrastructure and innovation under one roof — headquartered in Dar es Salaam, serving East Africa and beyond.', [('About', '')])
            + sec('about') + sec('founder') + sec('approach') + sec('industries') + std + cta_band() + '</main>\n' + footer())
    write('about.html', head('About Us | LINCASTLE TECHNOLOGIES, Dar es Salaam', 'LINCASTLE TECHNOLOGIES is a Tanzanian technology firm in Dar es Salaam founded by Luqman S. Mussa (MSc Information Security). Who we are, how we work and the sectors we serve.', 'about.html') + body + tail())

def services_page():
    body = (nav('services', alt='sw/index.html') + '<main id="main">\n'
            + page_hero('Services', 'Everything you need to <em>build, run and protect</em> your technology.', 'Eight core capabilities and four smart solutions — each designed to work on its own and to integrate with the rest.', [('Services', '')], 'https://images.pexels.com/photos/4508751/pexels-photo-4508751.jpeg?auto=compress&cs=tinysrgb&w=1600')
            + services_grid(head_html=False) + sec('approach') + faq_block(FAQ_COMMON, light=True) + cta_band() + '</main>\n' + footer())
    write('services.html', head('IT, Security & CCTV Services in Dar es Salaam | LINCASTLE TECHNOLOGIES', 'Cybersecurity, managed IT, networking, CCTV and access control, IoT, software, cloud backup, solar, fleet tracking, smart homes and smart agriculture across Dar es Salaam and Tanzania.', 'services.html') + body + tail())

def service_page(s):
    others = [o for o in SERVICES if o['slug'] != s['slug'] and o['group'] == s['group']][:3]
    rel_post = f'<a class="side-link" href="{post_href(s["related_post"])}">Read: related insight →</a>' if s['related_post'] else ''
    inc = ''.join(f'<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4 10-10"/></svg>{E(x)}</li>' for x in s['includes'])
    out = ''.join(f'<div class="oc"><b>{i+1:02d}</b><span>{E(x)}</span></div>' for i, x in enumerate(s['outcomes']))
    tags = ''.join(f'<li>{E(t)}</li>' for t in s['tags'])
    rel = ''.join(svc_card(o) for o in others)
    main = f'''<section class="block sd-sec">
  <div class="wrap sd-grid">
    <article class="sd-main">
      <div class="reveal"><span class="tag">Overview</span><p class="sd-intro">{E(s['intro'])}</p></div>
      <div class="reveal"><h2 class="sd-h">What's included</h2><ul class="incl">{inc}</ul></div>
      <div class="reveal"><h2 class="sd-h">What you get</h2><div class="outcomes">{out}</div></div>
      <div class="reveal"><h2 class="sd-h">Who it's for</h2><p class="sd-p">{E(s['audience'])}</p></div>
    </article>
    <aside class="sd-side">
      <div class="side-card">
        <svg class="svc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">{s['icon']}</svg>
        <h3>Talk to us about {E(s['title'].split(' & ')[0].lower())}</h3>
        <p>Free consultation, then a clear, itemised quotation. No obligation.</p>
        <a class="btn btn-solid" href="contact.html?service={E(s['title'])}#quote">Request a Quote →</a>
        <a class="btn btn-line" href="https://wa.me/255743882882?text={E('Hello LINCASTLE TECHNOLOGIES, I would like to ask about ' + s['title'] + '.').replace(' ', '%20')}" target="_blank" rel="noopener">WhatsApp Luqman</a>
        <ul class="side-tags">{tags}</ul>
        {rel_post}
        <a class="side-link" href="sw/{s['slug']}.html" hreflang="sw" lang="sw">Soma kwa Kiswahili →</a>
      </div>
    </aside>
  </div>
</section>
<section class="block rel-sec"><div class="wrap"><div class="reveal"><span class="tag">Related services</span></div><div class="svc-grid rel-grid">{rel}</div><a class="more-link" href="services.html">All services →</a></div></section>
'''
    body = (nav('services', alt=f'sw/{s["slug"]}.html' if s['slug'] in SW else 'sw/index.html') + '<main id="main">\n'
            + page_hero(('Core capability ' if s['group'] == 'core' else 'Smart solution ') + s['num'], E(s['title']), E(s['tagline']), [('Services', 'services.html'), (s['title'], '')], s['image'])
            + main + faq_block(s['faq'] + FAQ_COMMON) + cta_band('Ready to talk about<br><em>' + E(s['title'].split(' & ')[0].lower()) + '?</em>', 'Tell us about your site and what you need. We will come back within one working day.', s['title'])
            + '</main>\n' + footer())
    path = f'services/{s["slug"]}.html'
    svc_ld = ld({"@context": "https://schema.org", "@type": "Service", "name": s['title'], "serviceType": s['title'],
                 "description": s['short'], "url": SITE + path, "provider": {"@id": SITE + "#business"},
                 "areaServed": [{"@type": "City", "name": "Dar es Salaam"}, {"@type": "Country", "name": "Tanzania"}]})
    title = SEO_TITLES.get(s['slug'], s['title'] + ' in Dar es Salaam') + ' | LINCASTLE TECHNOLOGIES'
    desc = s['short'] if 'Dar es Salaam' in s['short'] else s['short'].rstrip('.') + '. Serving Dar es Salaam and all of Tanzania.'
    write(path, head(title, desc, path, svc_ld + hreflang(s['slug']), image=s['image'] if s['image'].startswith('http') else '') + body + tail(), root='../')

def work_page():
    body = (nav('work') + '<main id="main">\n'
            + page_hero('Our work', 'Projects, products <em>&amp; research.</em>', 'Client engagements, our own products and lab research. Some client names are withheld under confidentiality agreements.', [('Work', '')])
            + work_section(0, title=False) + cta_band() + '</main>\n' + footer())
    write('work.html', head('Projects & Case Studies | LINCASTLE TECHNOLOGIES', 'Selected projects, products and research by LINCASTLE TECHNOLOGIES in Tanzania: CCTV security assessments, web platforms, security lab builds and more.', 'work.html') + body + tail())

def project_page():
    body = (nav('work') + '<main id="main">\n'
            + page_hero('Project', '<span id="p-title">Loading…</span>', '<span id="p-sum"></span>', [('Work', 'work.html'), ('Project', '')], '', '<div class="p-meta" id="p-meta"></div>')
            + '''<section class="block sd-sec"><div class="wrap sd-grid">
  <article class="sd-main"><div id="p-cover"></div><div class="metrics" id="p-metrics" hidden></div><div class="prose" id="p-body"><div class="skel"></div></div><div class="chips" id="p-tags" style="margin-top:1.6rem"></div></article>
  <aside class="sd-side"><div class="side-card"><h3>Need something similar?</h3><p>Tell us about your site and goals — the first consultation is free.</p>
    <a class="btn btn-solid" href="contact.html#quote">Request a Quote →</a><a class="btn btn-line" href="work.html">← All work</a></div></aside>
</div></section>'''
            + cta_band() + '</main>\n' + footer())
    write('project.html', head('Project — LINCASTLE TECHNOLOGIES', 'A LINCASTLE TECHNOLOGIES project.', 'project.html', '<meta name="robots" content="noindex, follow">\n') + body + tail())

def insights_page():
    body = (nav('insights') + '<main id="main">\n'
            + page_hero('Insights', 'Practical advice <em>from the field.</em>', 'Plain-language guidance on security, data protection and smart technology.', [('Insights', '')])
            + insights_section(0).replace('<div class="svc-head reveal">', '<div class="svc-head reveal" hidden>') + cta_band() + '</main>\n' + footer())
    write('insights.html', head('Insights: Security & Tech Advice for Tanzania | LINCASTLE TECHNOLOGIES', 'Practical guidance on security, data protection and smart technology for organisations in Tanzania and East Africa.', 'insights.html') + body + tail())

def post_page():
    by = '<div class="byline"><img src="assets/img/founder-face.jpg" alt="" width="46" height="46"><div><b>Luqman S. Mussa</b><span id="p-meta"></span></div></div>'
    body = (nav('insights') + '<main id="main">\n'
            + page_hero('Insight', '<span id="p-title">Loading…</span>', '', [('Insights', 'insights.html'), ('Article', '')], '', by)
            + '''<article class="article"><div class="prose" id="p-body"><div class="skel"></div></div>
<div class="article-cta"><h3>Need help with this?</h3><p>Talk to LINCASTLE TECHNOLOGIES about an assessment or a project.</p><a class="btn btn-solid" href="contact.html#quote">Request a consultation →</a></div></article>'''
            + '</main>\n' + footer())
    write('post.html', head('Insight — LINCASTLE TECHNOLOGIES', 'Security, data protection and smart technology insights from LINCASTLE TECHNOLOGIES.', 'post.html', '<meta name="robots" content="noindex, follow">\n') + body + tail())

def contact_page():
    c = sec('contact').replace('<section id="contact" class="block">', '<section id="contact" class="block">').replace('<form class="qform reveal" id="leadform" novalidate>', '<form class="qform reveal" id="leadform" novalidate><span id="quote" class="anchor"></span>')
    c = c.replace('<span class="tag">Start a Project</span>', '<span class="tag">Get in touch</span>')
    mp = f'<a class="map-link" href="{E(MAP_URL)}" target="_blank" rel="noopener">Find our office on Google Maps (Outbound Road, Magomeni Mapipa) →</a>'
    c = c.replace('<div class="clist" id="contacts"></div>', '<div class="clist" id="contacts"></div>\n      ' + mp + '\n      <div class="follow"><h5>Follow us</h5>' + socials() + '</div>')
    body = (nav('contact') + '<main id="main">\n'
            + page_hero('Contact', 'Tell us what you need <em>protected.</em>', 'Request a free consultation, call, or message us on WhatsApp. We reply within one working day.', [('Contact', '')])
            + c + faq_block(FAQ_COMMON) + '</main>\n' + footer())
    write('contact.html', head('Contact Us & Request a Quote | LINCASTLE TECHNOLOGIES, Dar es Salaam', 'Request a free consultation or quotation from LINCASTLE TECHNOLOGIES, Magomeni Mapipa, Dar es Salaam. Call or WhatsApp +255 743 882 882. Open Mon to Sat, 08:00 to 18:00.', 'contact.html') + body + tail())

def privacy_page():
    txt = open(os.path.join(SEC, 'privacy-body.html')).read()
    body = (nav('') + '<main id="main">\n' + page_hero('Legal', 'Privacy <em>notice.</em>', 'How we handle the details you send us through this website.', [('Privacy', '')])
            + f'<article class="article prose">{txt}</article>' + '</main>\n' + footer())
    write('privacy.html', head('Privacy Notice | LINCASTLE TECHNOLOGIES', 'How LINCASTLE TECHNOLOGIES handles personal data submitted through this website.', 'privacy.html') + body + tail())

def notfound_page():
    body = (nav('') + '<main id="main">\n' + page_hero('404', 'This page has <em>moved or vanished.</em>', 'Let\'s get you back on track.', [('Not found', '')], '', '<div class="hero-actions" style="margin-top:2rem"><a class="btn btn-solid" href="index.html">Go to homepage →</a><a class="btn btn-line" href="services.html">Browse services</a></div>')
            + '</main>\n' + footer())
    doc = head('Page not found — LINCASTLE TECHNOLOGIES', 'Page not found', '404.html') + body + tail()
    write('404.html', doc, root='/')

# ------------------------------------------------------------------ content pages
# Each published article and project gets its own crawlable page
# (insights/<slug>.html, work/<slug>.html) so Google can index it.
# Content comes from the live Supabase database when reachable, else data/seed.json.
def load_content():
    seed = json.load(open(os.path.join(ROOT, 'data/seed.json'), encoding='utf-8'))
    posts = [p for p in seed['posts'] if p.get('published')]
    projects = [p for p in seed['projects'] if p.get('published')]
    try:
        import urllib.request
        cfg = open(os.path.join(ROOT, 'assets/js/config.js'), encoding='utf-8').read()
        url = re.search(r'SUPABASE_URL:\s*"([^"]+)"', cfg).group(1)
        key = re.search(r'SUPABASE_ANON_KEY:\s*"([^"]+)"', cfg).group(1)
        def get(q):
            req = urllib.request.Request(url + '/rest/v1/' + q, headers={'apikey': key, 'Authorization': 'Bearer ' + key})
            return json.load(urllib.request.urlopen(req, timeout=15))
        lp = get('posts?select=*&published=eq.true')
        lj = get('projects?select=*&published=eq.true&order=sort_order.asc')
        if isinstance(lp, list) and isinstance(lj, list) and (lp or lj):
            posts, projects = lp, lj
            print('  content: live database')
    except Exception as e:
        print('  content: data/seed.json (database not reachable: %s)' % e.__class__.__name__)
    now = datetime.datetime.now(datetime.timezone.utc)
    def when(p):
        try: return datetime.datetime.fromisoformat((p.get('published_at') or '').replace('Z', '+00:00'))
        except ValueError: return None
    posts = sorted([p for p in posts if when(p) and when(p) <= now], key=when, reverse=True)
    return posts, projects

def md_inline(t):
    t = E(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\w)', r'<em>\1</em>', t)
    def link(m):
        label, href = m.group(1), m.group(2)
        if not re.match(r'^(https?://|mailto:|/|[\w-]+\.html)', href):
            return label
        ext = ' target="_blank" rel="noopener"' if href.startswith('http') else ''
        return f'<a href="{href}"{ext}>{label}</a>'
    return re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, t)

def md(text):
    """Small Markdown renderer for article/project bodies: headings, lists, quotes, paragraphs."""
    out, para, lst = [], [], None
    def flush():
        nonlocal para, lst
        if para:
            out.append('<p>' + md_inline(' '.join(para)) + '</p>'); para = []
        if lst:
            out.append(f'<{lst[0]}>' + ''.join(f'<li>{md_inline(i)}</li>' for i in lst[1]) + f'</{lst[0]}>'); lst = None
    for line in (text or '').replace('\r', '').split('\n'):
        st = line.strip()
        h = re.match(r'^(#{1,4})\s+(.*)', st)
        ul = re.match(r'^[-*+]\s+(.*)', st)
        ol = re.match(r'^\d+[.)]\s+(.*)', st)
        if not st:
            flush()
        elif h:
            flush(); n = max(2, len(h.group(1))); out.append(f'<h{n}>{md_inline(h.group(2))}</h{n}>')
        elif ul or ol:
            kind = 'ul' if ul else 'ol'
            if para or (lst and lst[0] != kind):
                flush()
            if not lst:
                lst = (kind, [])
            lst[1].append((ul or ol).group(1))
        elif st.startswith('>'):
            flush(); out.append('<blockquote><p>' + md_inline(st.lstrip('> ')) + '</p></blockquote>')
        elif lst and line.startswith((' ', '\t')):
            lst[1][-1] += ' ' + st
        else:
            if lst:
                flush()
            para.append(st)
    flush()
    return '\n'.join(out)

def img_url(u):
    """Absolute image URL, moved to the site's own domain when it is one of ours."""
    u = u or ''
    for old in ('https://lincastlelm-source.github.io/', SITE):
        if u.startswith(old):
            return SITE + u[len(old):]
    return u if u.startswith('https://') else ''

def plain(text, n=158):
    t = re.sub(r'\]\([^)]*\)', ']', text or '')
    t = ' '.join(re.sub(r'[#*_`>\[\]]', '', t).split())
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + '…'

def post_href(slug):
    return f'insights/{slug}.html' if slug in STATIC['posts'] else f'post.html?slug={slug}'

ARTICLE_CTA = ('<div class="article-cta"><h3>Need help with this?</h3><p>Talk to LINCASTLE TECHNOLOGIES about an assessment or a project.</p>'
               '<a class="btn btn-solid" href="contact.html#quote">Request a consultation →</a></div>')

def post_static(p):
    path = f'insights/{p["slug"]}.html'
    date = (p.get('published_at') or '')[:10]
    nice = datetime.date.fromisoformat(date).strftime('%-d %B %Y') if date else ''
    cover = img_url(p.get('cover_url'))
    desc = p.get('excerpt') or plain(p.get('body'))
    line = '  ·  '.join(x for x in [nice] + list(p.get('tags') or []) if x)
    by = f'<div class="byline"><img src="assets/img/founder-face.jpg" alt="Luqman S. Mussa" width="46" height="46"><div><b>Luqman S. Mussa</b><span>{E(line)}</span></div></div>'
    art_ld = ld({"@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'], "description": desc,
                 "datePublished": p.get('published_at'), "dateModified": p.get('updated_at') or p.get('published_at'),
                 "image": cover or SITE + 'assets/img/og.png', "url": SITE + path, "mainEntityOfPage": SITE + path,
                 "inLanguage": "en", "keywords": ', '.join(p.get('tags') or []),
                 "author": {"@type": "Person", "name": "Luqman S. Mussa", "url": SITE + "about.html#founder"},
                 "publisher": {"@id": SITE + "#business"}})
    cov = f'<img class="post-cover" src="{E(cover)}" alt="{E(p["title"])}" referrerpolicy="no-referrer" onerror="this.remove()">' if cover else ''
    body = (nav('insights') + '<main id="main">\n'
            + page_hero('Insight', E(p['title']), '', [('Insights', 'insights.html'), (p['title'], '')], '', by)
            + f'<article class="article"><div class="prose">{cov}{md(p.get("body"))}</div>\n{ARTICLE_CTA}</article>'
            + '</main>\n' + footer())
    write(path, head(p['title'] + ' | LINCASTLE TECHNOLOGIES', desc, path, art_ld, 'article', cover) + body + tail(), root='../')

STATUS = {'completed': 'Completed', 'ongoing': 'In progress', 'live': 'Live'}

def project_static(p):
    path = f'work/{p["slug"]}.html'
    cover = img_url(p.get('cover_url'))
    desc = plain(p.get('summary') or p.get('body'))
    st = p.get('status') or ''
    badge = f'<span class="wbadge {E(st)}">{E(STATUS.get(st, st))}</span>' if st else ''
    meta = ' · '.join(str(x) for x in [p.get('category'), p.get('year')] if x)
    pm = f'<div class="p-meta">{badge}<span>{E(meta)}</span><span><b>Client:</b> {E(p.get("client") or "—")}</span></div>'
    cov = f'<div class="wcover"><img src="{E(cover)}" alt="{E(p["title"])}" referrerpolicy="no-referrer" onerror="this.remove()"></div>' if cover else ''
    mets = ''.join(f'<div><b>{E(str(m.get("value", "")))}</b><span>{E(str(m.get("label", "")))}</span></div>' for m in (p.get('metrics') or []))
    mets = f'<div class="metrics">{mets}</div>' if mets else ''
    tags = ''.join(f'<span>{E(t)}</span>' for t in (p.get('tags') or []))
    pj_ld = ld({"@context": "https://schema.org", "@type": "CreativeWork", "name": p['title'], "description": desc,
                "url": SITE + path, "image": cover or SITE + 'assets/img/og.png', "dateCreated": str(p.get('year') or ''),
                "keywords": ', '.join(p.get('tags') or []), "creator": {"@id": SITE + "#business"}})
    side = ('<aside class="sd-side"><div class="side-card"><h3>Need something similar?</h3><p>Tell us about your site and goals — the first consultation is free.</p>'
            '<a class="btn btn-solid" href="contact.html#quote">Request a Quote →</a><a class="btn btn-line" href="work.html">← All work</a></div></aside>')
    main = (f'<section class="block sd-sec"><div class="wrap sd-grid">\n  <article class="sd-main">{cov}{mets}'
            f'<div class="prose">{md(p.get("body") or p.get("summary"))}</div><div class="chips" style="margin-top:1.6rem">{tags}</div></article>\n  {side}\n</div></section>\n')
    body = (nav('work') + '<main id="main">\n'
            + page_hero('Project', E(p['title']), E(p.get('summary') or ''), [('Work', 'work.html'), (p['title'], '')], '', pm)
            + main + cta_band() + '</main>\n' + footer())
    write(path, head(p['title'] + ' | LINCASTLE TECHNOLOGIES', desc, path, pj_ld, 'article', cover) + body + tail(), root='../')

def sitemap(posts, projects):
    today = datetime.date.today().isoformat()
    urls = [('', 'weekly', '1.0'), ('services.html', 'monthly', '0.9'), ('contact.html', 'monthly', '0.8'), ('about.html', 'monthly', '0.7'),
            ('work.html', 'monthly', '0.7'), ('insights.html', 'weekly', '0.7')]
    urls += [(f'services/{s["slug"]}.html', 'monthly', '0.9') for s in SERVICES]
    urls += [('sw/index.html', 'monthly', '0.8')] + [(f'sw/{s["slug"]}.html', 'monthly', '0.8') for s in SERVICES if s['slug'] in SW]
    urls += [(f'insights/{p["slug"]}.html', 'monthly', '0.6') for p in posts]
    urls += [(f'work/{p["slug"]}.html', 'yearly', '0.6') for p in projects]
    urls += [('privacy.html', 'yearly', '0.2')]
    rows = ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod><changefreq>{c}</changefreq><priority>{pr}</priority></url>\n' for u, c, pr in urls)
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + rows + '</urlset>\n')
    print('  wrote sitemap.xml (%d urls)' % len(urls))

def catalog():
    data = [dict(slug=s['slug'], title=s['title'], group=s['group']) for s in SERVICES]
    open(os.path.join(ROOT, 'assets/js/catalog.js'), 'w').write('/* generated by _build/build.py */\nwindow.LC_SERVICES = ' + json.dumps(data, ensure_ascii=False) + ';\n'
        + 'window.LC_STATIC = ' + json.dumps({k: sorted(v) for k, v in STATIC.items()}) + ';\n')
    print('  wrote assets/js/catalog.js')

STATIC = {'posts': set(), 'projects': set()}

# ------------------------------------------------------------------ Kiswahili
def hreflang(slug):
    """Alternate-language links between services/<slug>.html and sw/<slug>.html."""
    if slug and slug not in SW:
        return ''
    en = SITE + (f'services/{slug}.html' if slug else 'services.html')
    sw = SITE + (f'sw/{slug}.html' if slug else 'sw/index.html')
    return (f'\n<link rel="alternate" hreflang="en" href="{en}">\n<link rel="alternate" hreflang="sw" href="{sw}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{en}">\n')

def sw_text(doc):
    """Translate the few English strings that shared blocks carry."""
    for a, b in [('Request a Quote →', 'Omba Nukuu ya Bei →'), ('Chat on WhatsApp', 'Ongea nasi WhatsApp'),
                 ('Frequently asked <em>questions.</em>', 'Maswali <em>yanayoulizwa mara kwa mara.</em>'),
                 ("Can't find your answer? Ask the assistant in the corner or message Luqman directly on WhatsApp.",
                  'Hujapata jibu lako? Tuma ujumbe WhatsApp au piga +255 743 882 882.'),
                 ('<li><a href="index.html">Home</a></li>', '<li><a href="index.html">Mwanzo</a></li>'),
                 ('Learn more →', 'Soma zaidi →')]:
        doc = doc.replace(a, b)
    return doc

def sw_card(s):
    t = SW[s['slug']]
    return f'''<a class="svc reveal" href="sw/{s['slug']}.html">
        <div class="svc-num">{s['num']}</div>
        <svg class="svc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">{s['icon']}</svg>
        <h3>{E(t['title'])}</h3>
        <p>{E(t['short'])}</p>
        <span class="svc-more">Soma zaidi →</span>
      </a>'''

def sw_cta(title, service=''):
    return cta_band(title, 'Tuambie unachohitaji. Tutakujibu ndani ya siku moja ya kazi. Ofisi: Outbound Road, Magomeni Mapipa, Dar es Salaam.', service)

def sw_hub():
    core = ''.join(sw_card(s) for s in CORE if s['slug'] in SW)
    smart = ''.join(sw_card(s) for s in SMART if s['slug'] in SW)
    grid = f'''<section id="services" class="block"><div class="wrap">
    <div class="svc-grid">{core}</div>
    <div class="smart-head reveal"><span class="tag">Suluhisho janja</span><h3>Mifumo janja kwa nyumba, magari na mashamba.</h3></div>
    <div class="smart-grid">{smart}</div>
    <p class="lead" style="margin-top:2rem"><a href="services.html" hreflang="en" lang="en">Read in English →</a></p>
  </div></section>
'''
    body = (nav('services', 'sw', 'services.html') + '<main id="main" lang="sw">\n'
            + page_hero('Huduma zetu', SW_HUB['h1'], E(SW_HUB['intro']), [('Huduma', '')])
            + grid + faq_block(FAQ_COMMON_SW, light=True) + sw_cta('Tujenge kitu<br><em>kinachodumu.</em>') + '</main>\n' + footer())
    doc = head(SW_HUB['title'] + ' | LINCASTLE TECHNOLOGIES', SW_HUB['desc'], 'sw/index.html', hreflang(''), lang='sw') + body + tail()
    write('sw/index.html', sw_text(doc), root='../')

def sw_service_page(s):
    t = SW[s['slug']]
    inc = ''.join(f'<li><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4 10-10"/></svg>{E(x)}</li>' for x in t['includes'])
    rel = [o for o in SERVICES if o['slug'] != s['slug'] and o['group'] == s['group'] and o['slug'] in SW][:3]
    others = ''.join(sw_card(o) for o in rel)
    wa = ('Habari LINCASTLE TECHNOLOGIES, naomba maelezo kuhusu ' + t['title'] + '.').replace(' ', '%20')
    main = f'''<section class="block sd-sec">
  <div class="wrap sd-grid">
    <article class="sd-main">
      <div class="reveal"><span class="tag">Maelezo</span><p class="sd-intro">{E(t['intro'])}</p></div>
      <div class="reveal"><h2 class="sd-h">Tunachofanya</h2><ul class="incl">{inc}</ul></div>
      <div class="reveal"><h2 class="sd-h">Inamfaa nani</h2><p class="sd-p">{E(t['audience'])}</p></div>
    </article>
    <aside class="sd-side">
      <div class="side-card">
        <svg class="svc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">{s['icon']}</svg>
        <h3>Ongea nasi kuhusu {E(t['title'].lower())}</h3>
        <p>Ushauri wa awali ni bure, kisha unapata nukuu ya bei iliyo wazi. Hakuna lazima.</p>
        <a class="btn btn-solid" href="contact.html?service={E(s['title'])}#quote">Omba Nukuu ya Bei →</a>
        <a class="btn btn-line" href="https://wa.me/255743882882?text={E(wa)}" target="_blank" rel="noopener">WhatsApp: +255 743 882 882</a>
        <a class="side-link" href="services/{s['slug']}.html" hreflang="en" lang="en">Read in English →</a>
      </div>
    </aside>
  </div>
</section>
<section class="block rel-sec"><div class="wrap"><div class="reveal"><span class="tag">Huduma nyingine</span></div><div class="svc-grid rel-grid">{others}</div><a class="more-link" href="sw/index.html">Huduma zote →</a></div></section>
'''
    body = (nav('services', 'sw', f'services/{s["slug"]}.html') + '<main id="main" lang="sw">\n'
            + page_hero('Huduma ' + s['num'], E(t['title']), '', [('Huduma', 'sw/index.html'), (t['title'], '')], s['image'])
            + main + faq_block(t['faq'] + FAQ_COMMON_SW) + sw_cta('Uko tayari<br><em>kuanza?</em>', s['title']) + '</main>\n' + footer())
    path = f'sw/{s["slug"]}.html'
    svc_ld = ld({"@context": "https://schema.org", "@type": "Service", "name": t['title'], "serviceType": s['title'], "inLanguage": "sw",
                 "description": t['short'], "url": SITE + path, "provider": {"@id": SITE + "#business"},
                 "areaServed": [{"@type": "City", "name": "Dar es Salaam"}, {"@type": "Country", "name": "Tanzania"}]})
    desc = t['short'].rstrip('.') + '. LINCASTLE TECHNOLOGIES, Magomeni Mapipa, Dar es Salaam. Piga au WhatsApp +255 743 882 882.'
    doc = head(t['seo'] + ' | LINCASTLE TECHNOLOGIES', desc, path, svc_ld + hreflang(s['slug']),
               image=s['image'] if s['image'].startswith('http') else '', lang='sw') + body + tail()
    write(path, sw_text(doc), root='../')

if __name__ == '__main__':
    POSTS, PROJECTS = load_content()
    STATIC['posts'] = {p['slug'] for p in POSTS}; STATIC['projects'] = {p['slug'] for p in PROJECTS}
    catalog()
    home(); about(); services_page()
    for s in SERVICES: service_page(s)
    sw_hub()
    for s in SERVICES:
        if s['slug'] in SW: sw_service_page(s)
    work_page(); project_page(); insights_page(); post_page(); contact_page(); privacy_page(); notfound_page()
    for p in POSTS: post_static(p)
    for p in PROJECTS: project_static(p)
    sitemap(POSTS, PROJECTS)
    print('done:', 12 + len(SERVICES) + len(SW) + len(POSTS) + len(PROJECTS), 'pages')
