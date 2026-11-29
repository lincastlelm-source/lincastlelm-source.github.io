/* LINCASTLE website assistant — free, rule-based FAQ bot with WhatsApp hand-off.
   Edit answers in KB below. Unanswered questions are logged (anonymously) to
   Supabase table chat_questions so new answers can be added over time. */
(function(){
  const C = (window.LINCASTLE_CONFIG || {}).company || {};
  const WA = C.whatsapp || 'https://wa.me/255743882882';
  const $ = (s, r=document) => r.querySelector(s);
  const norm = s => ' ' + String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9+&\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';

  /* ---------- knowledge base ---------- */
  const R = (document.querySelector('meta[name="site-root"]') || {}).content || './';
  const go = (label, href) => ({ label, href: /^(https?:|#|mailto:|tel:)/.test(href) ? href : R + href });
  const ask = (label, q) => ({ label, q });
  const TALK = ask('Talk to Luqman', '__handoff__');
  const QUOTE = go('Request a consultation', 'contact.html#quote');
  const KB = [
    { id: 'services', k: ['what do you offer', 'services you offer', 'mnatoa huduma gani', 'huduma zenu', 'what can you do', 'help me with', 'services', 'service', 'what do you do', 'capabilities', 'huduma', 'mnafanya nini', 'solutions'],
      a: `We're one firm for every layer of your technology:
        <ul><li><b>Cybersecurity</b> — VAPT, penetration testing, SOC monitoring, incident response, PDPA compliance</li>
        <li><b>Managed IT &amp; support</b>, <b>network engineering &amp; cabling</b></li>
        <li><b>Smart surveillance</b> — CCTV, access control, electric fencing, alarms</li>
        <li><b>Smart solutions</b> — solar, fleet tracking, smart homes, farm &amp; poultry automation, custom IoT</li>
        <li><b>Software, web &amp; automation</b>, <b>cloud &amp; backup</b>, <b>advisory &amp; training</b></li></ul>`,
      chips: [ask('Cybersecurity', 'cybersecurity'), ask('CCTV', 'cctv'), ask('Solar', 'solar'), ask('Fleet tracking', 'fleet tracking'), go('See all services', 'services.html')] },
    { id: 'price', k: ['bei gani', 'ni shilingi ngapi', 'kiasi gani', 'ngapi', 'gharama zenu', 'rate', 'rates', 'charges', 'discount', 'payment', 'price', 'pricing', 'cost', 'how much', 'charge', 'fee', 'fees', 'quote', 'quotation', 'bei', 'gharama', 'shilingi', 'tzs', 'budget', 'affordable', 'cheap', 'expensive'],
      a: 'Every project is priced to your site and needs, so we don\'t publish a fixed price list. The <b>first consultation is free</b>: we assess what you need and send a clear, itemised quotation — no obligation. Smaller fixed-scope packages (like a security policy pack) are also available.',
      chips: [QUOTE, ask('What happens next?', 'how do you work'), TALK] },
    { id: 'process', k: ['how do you work', 'process', 'steps', 'approach', 'methodology', 'what happens', 'next step', 'procedure', 'mnafanyaje'],
      a: 'Our approach is <b>Discover → Design → Deploy → Defend &amp; Maintain</b>. We map your environment and risks first, design a solution that fits your budget, install and test it properly, then stay accountable with maintenance and support.',
      chips: [QUOTE, ask('Do you offer support?', 'maintenance support'), TALK] },
    { id: 'cyber', k: ['udukuzi', 'mdukuzi', 'security testing', 'security audit', 'network security', 'it security', 'data breach', 'penetration testing', 'cyber', 'cybersecurity', 'security assessment', 'vapt', 'penetration', 'pentest', 'pen test', 'hack', 'hacked', 'hacker', 'vulnerability', 'audit', 'soc', 'siem', 'wazuh', 'firewall', 'ransomware', 'malware', 'virus', 'phishing', 'breach', 'iso 27001', 'iso27001', 'usalama wa mtandao'],
      a: 'Our cybersecurity work covers <b>vulnerability assessment &amp; penetration testing</b> (external, internal, web, mobile, Active Directory), <b>security audits</b>, <b>SOC monitoring</b> with Wazuh and Security Onion, <b>incident response</b>, hardening and staff awareness training. Testing is authorised, controlled and safe for production systems, and you get a risk-rated report with clear fixes.',
      chips: [ask('Were you hacked?', 'we have been hacked'), ask('PDPA compliance', 'pdpa'), QUOTE] },
    { id: 'incident', k: ['nimedukuliwa', 'tumedukuliwa', 'imedukuliwa', 'account imeibiwa', 'account hacked', 'hacked', 'being hacked', 'under attack', 'virus attack', 'been hacked', 'got hacked', 'we are hacked', 'attack now', 'emergency', 'urgent', 'compromised', 'ransom', 'dharura', 'tumevamiwa'],
      a: '⚠️ If you think you\'re under attack right now: <b>don\'t switch machines off</b> (evidence lives in memory), disconnect affected devices from the network, change passwords from a clean device, and <b>contact us on WhatsApp immediately</b> so we can help contain it.',
      chips: [TALK] },
    { id: 'pdpa', k: ['pdpa', 'data protection', 'personal data', 'privacy law', 'compliance', 'regulation', 'pdpc', 'dpo', 'gdpr', 'ulinzi wa taarifa'],
      a: 'Tanzania\'s <b>Personal Data Protection Act 2022</b> applies to almost any organisation that collects personal data — customers, staff, even visitors on CCTV. We help with registration readiness, privacy notices, policies, access reviews, breach-response plans and data protection officer support.',
      chips: [go('Read: PDPA checklist', 'post.html?slug=pdpa-2022-what-smes-must-do'), QUOTE, TALK] },
    { id: 'cctv', k: ['kamera za usalama', 'camera za ulinzi', 'cctv camera', 'cctv cameras', 'security camera', 'security cameras', 'camera', 'kamera', 'ulinzi wa nyumba', 'alarm system', 'cctv', 'camera', 'cameras', 'kamera', 'surveillance', 'nvr', 'dvr', 'access control', 'biometric', 'fingerprint', 'alarm', 'intrusion', 'electric fence', 'fence', 'perimeter', 'ulinzi', 'security system'],
      a: 'We design, supply and install <b>CCTV</b> (IP/HD, remote phone viewing, night vision), <b>access control &amp; biometrics</b>, <b>alarms</b> and <b>electric fencing</b>. We also do <b>independent assessments of existing CCTV systems</b> — blind spots, recording, access and backup power — with a report and costed fixes.',
      chips: [go('Read: common CCTV mistakes', 'post.html?slug=cctv-mistakes-we-keep-finding'), QUOTE, TALK] },
    { id: 'solar', k: ['solar backup', 'battery backup', 'power backup', 'nishati ya jua', 'paneli', 'paneli za jua', 'solar panel', 'solar panels', 'umeme wa jua', 'power cuts', 'umeme unakatika', 'load shedding', 'solar', 'sola', 'inverter', 'battery', 'batteries', 'power', 'umeme', 'energy', 'off grid', 'hybrid', 'generator', 'backup power', 'ups'],
      a: 'We install <b>off-grid and hybrid solar</b> with battery storage, intelligent inverters, automatic source switching and remote monitoring. Every system starts with a <b>load assessment</b> so it\'s sized correctly for how you actually use power.',
      chips: [go('Read: sizing solar honestly', 'post.html?slug=sizing-solar-honestly'), QUOTE, TALK] },
    { id: 'fleet', k: ['kufuatilia gari', 'kufuatilia magari', 'tracker ya gari', 'car tracker', 'car tracking', 'vehicle tracking', 'fuel theft', 'wizi wa mafuta', 'fleet', 'tracking', 'tracker', 'gps', 'vehicle', 'vehicles', 'car', 'cars', 'truck', 'fuel', 'magari', 'gari'],
      a: 'Our <b>vehicle &amp; fleet tracking</b> gives real-time GPS location, geofencing, route history, driver-behaviour reports and fuel monitoring with alerts for abnormal consumption where supported — from one car to a full fleet.',
      chips: [QUOTE, TALK] },
    { id: 'smart', k: ['nyumba janja', 'smart house', 'automate', 'automated', 'remote control', 'smart home', 'automation', 'home automation', 'lights', 'smart', 'iot', 'sensor', 'sensors', 'embedded', 'electronics', 'arduino', 'custom device'],
      a: 'We build <b>smart home automation</b> (lighting, gates, sockets, scenes, voice control) and <b>custom IoT &amp; electronics</b> — sensors, controllers and dashboards engineered for your process, from prototype to installation.',
      chips: [QUOTE, TALK] },
    { id: 'agri', k: ['umwagiliaji', 'mifugo', 'incubators', 'farmers', 'mkulima', 'farm', 'farming', 'agriculture', 'irrigation', 'poultry', 'chicken', 'kuku', 'incubator', 'brooder', 'shamba', 'kilimo', 'greenhouse'],
      a: 'For farms we automate <b>irrigation</b> (soil-moisture sensing, pump control, solar-powered) and <b>poultry</b> — incubator and brooder controllers that keep temperature, humidity and ventilation stable, with alerts to your phone.',
      chips: [QUOTE, TALK] },
    { id: 'it', k: ['kompyuta', 'komputa', 'intaneti', 'internet', 'wi-fi', 'office network', 'it support', 'managed it', 'it support', 'helpdesk', 'computer', 'computers', 'laptop', 'printer', 'network', 'networking', 'wifi', 'wi fi', 'internet', 'cabling', 'lan', 'vpn', 'router', 'server', 'servers', 'mtandao'],
      a: 'We provide <b>managed IT support</b> (maintenance, helpdesk, system administration) and <b>network engineering</b> — design, structured cabling, Wi-Fi, VPNs and firewall configuration, installed and documented properly.',
      chips: [QUOTE, TALK] },
    { id: 'web', k: ['website', 'tovuti', 'mfumo', 'systems', 'web app', 'online shop', 'ecommerce', 'e-commerce', 'logo', 'branding', 'website', 'web', 'app', 'software', 'system', 'develop', 'developer', 'mobile app', 'tovuti', 'programming'],
      a: 'We build <b>websites, web apps and workflow automation</b> — including secure enquiry systems and private admin dashboards like the one behind this site.',
      chips: [QUOTE, TALK] },
    { id: 'cloud', k: ['cloud', 'data backup', 'backup data', 'backup my data', 'cloud backup', 'backup solution', 'server backup', 'disaster recovery', 'dr', 'business continuity', 'restore', 'data loss'],
      a: 'We plan and implement <b>backups, cloud migration and disaster recovery</b> so an outage, theft or ransomware attack doesn\'t become a business failure — including regular recovery testing.',
      chips: [QUOTE, TALK] },
    { id: 'training', k: ['mafunzo', 'semina', 'seminar', 'teach my staff', 'training', 'train', 'awareness', 'course', 'workshop', 'mafunzo', 'teach', 'capacity building', 'advisory', 'consulting', 'consultancy', 'strategy'],
      a: 'We run <b>security awareness training</b> for staff and offer <b>advisory</b> — technology roadmaps, security strategy and hands-on capacity building for your IT team.',
      chips: [QUOTE, TALK] },
    { id: 'support', k: ['maintenance', 'support', 'after sales', 'warranty', 'repair', 'fix', 'service contract', 'sla'],
      a: 'Yes — we stay with you after installation: <b>maintenance, monitoring, repairs and upgrades</b>, with support agreements available for organisations that need guaranteed response.',
      chips: [QUOTE, TALK] },
    { id: 'location', k: ['mpo wapi', 'mko wapi', 'ofisi yenu', 'ofisi iko wapi', 'where is your office', 'near me', 'directions', 'where', 'location', 'located', 'office', 'address', 'wapi', 'mko wapi', 'dar', 'dar es salaam', 'magomeni', 'visit', 'come to', 'arusha', 'dodoma', 'mwanza', 'zanzibar', 'kenya', 'uganda', 'outside dar', 'region'],
      a: `Our office is in <b>${C.office || 'Magomeni Mapipa, Dar es Salaam'}</b>. We work across Tanzania and East Africa — site visits outside Dar es Salaam can be arranged.`,
      chips: [TALK, QUOTE] },
    { id: 'hours', k: ['saa za kazi', 'mnafunga saa ngapi', 'are you open', 'open today', 'hours', 'open', 'opening', 'time', 'working hours', 'saa ngapi', 'mnafungua', 'weekend', 'sunday', 'saturday'],
      a: `We're available <b>${C.hours || 'Monday to Saturday'}</b>. WhatsApp messages outside these hours are answered the next working day.`,
      chips: [TALK] },
    { id: 'contact', k: ['namba yenu', 'nipigie', 'call me', 'contact you', 'talk to someone', 'talk to a person', 'speak to someone', 'whatsapp number', 'contact', 'phone', 'call', 'number', 'email', 'whatsapp', 'reach', 'namba', 'simu', 'piga'],
      a: `📞 <b>${C.phone || '+255 743 882 882'}</b> (call or WhatsApp)<br>✉️ <b>${C.email || ''}</b><br>📍 ${C.office || 'Dar es Salaam'}`,
      chips: [TALK, QUOTE] },
    { id: 'who', k: ['who are you', 'about', 'company', 'lincastle', 'founder', 'owner', 'luqman', 'experience', 'qualified', 'certified', 'team'],
      a: 'LINCASTLE TECHNOLOGIES is a multidisciplinary technology firm in Dar es Salaam, founded and led by <b>Luqman S. Mussa</b> — MSc Information Security (First Class) with 9+ years in ICT, infrastructure and information security. He leads engagements personally.',
      chips: [go('Meet the founder', 'about.html#founder'), TALK] },
    { id: 'thanks', k: ['thanks', 'thank you', 'thank u', 'thanx', 'thx', 'tnx', 'ty', 'asante', 'ahsante', 'asanteni', 'nashukuru', 'shukran', 'shukrani', 'merci', 'gracias', 'obrigado', 'obrigada', 'danke', 'grazie', 'great', 'ok thanks', 'cool', 'sawa', 'poa', 'nice', 'awesome', 'perfect'],
      a: 'Karibu sana! Anything else I can help with?',
      chips: [ask('Services', 'what services do you offer'), TALK] },
    { id: 'bye', k: ['bye', 'goodbye', 'good bye', 'see you', 'see ya', 'kwaheri', 'kwa heri', 'tutaonana', 'baadaye', 'badae', 'usiku mwema', 'good night', 'au revoir', 'adios', 'tschuss', 'ma salama', 'ma\'a salama'],
      a: 'Asante kwa kututembelea — thank you for visiting! 👋 Whenever you\'re ready, Luqman is one tap away on WhatsApp.',
      chips: [TALK] },
    { id: 'bot', k: ['are you human', 'are you a bot', 'real person', 'robot', 'ai'],
      a: 'I\'m LINCASTLE\'s automatic assistant. For a real conversation, tap <b>Talk to Luqman</b> and you\'ll reach him on WhatsApp.',
      chips: [TALK] }
  ];
  const START_CHIPS = [ask('Our services', 'what services do you offer'), ask('Pricing', 'how much does it cost'), ask('CCTV & security', 'cctv'), ask('Cybersecurity', 'cybersecurity'), ask('Where are you?', 'where are you located'), TALK];

  /* ---------- understanding engine ---------- */
  const STOP = new Set(('a an the i im me my mine we our us you your u ur is are am was be been to of for and or in on at it its this that these those do does did can could would will shall should please pls plz kindly want wanted need needs like have has had get got with about from by just also so very really any some some one there here sir madam bro boss dear team guys all everyone ' +
    'na ya wa kwa ni la za je nataka ninataka naomba tafadhali mimi sisi nyinyi wewe hii huu hiyo kuhusu kama pia tu sana ndio hapana kaka dada ndugu mkuu bwana mama baba').split(' '));
  const FILLER = new Set([...STOP, 'luqman', 'lincastle', 'technologies', 'assistant', 'bot', 'there', 'friend', 'again', 'oh', 'ok', 'okay', 'well']);
  const words = t => norm(t).trim().split(' ').filter(Boolean);
  function lev(a, b){
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++){ let p = d[0]; d[0] = i;
      for (let j = 1; j <= b.length; j++){ const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] === b[j - 1] ? 0 : 1)); p = t; } }
    return d[b.length];
  }
  const stem = w => w.length > 4 ? w.replace(/(ings|ing|ers|er|ed|es|s)$/, '') : w;
  function wordHit(tok, kw){
    if (tok === kw) return 2;
    if (kw.length < 4 || tok.length < 4) return 0;          // short words must match exactly
    if (stem(tok) === stem(kw)) return 1.8;                  // cameras ~ camera, installing ~ install
    if (kw.length >= 5 && tok.length >= 5 && lev(tok, kw) <= (kw.length >= 8 ? 2 : 1)) return 1.3;   // typos: secuirty, camra, solr
    return 0;
  }
  function rank(text){
    const t = norm(text), toks = words(text).filter(w => !STOP.has(w));
    return KB.map(item => {
      let s = 0;
      for (const kw of item.k){
        const k = norm(kw).trim();
        if (k.includes(' ')) { if (t.includes(' ' + k + ' ')) s += k.split(' ').length * 2.5; }
        else { let b = 0; for (const tok of toks){ const w = wordHit(tok, k); if (w > b) b = w; } s += b; }
      }
      return { item, s };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
  }

  /* ---------- greetings in many languages ---------- */
  const hour = () => new Date().getHours();
  const tod = () => hour() < 12 ? 'Good morning' : hour() < 17 ? 'Good afternoon' : 'Good evening';
  const GREETS = [
    { p: ['shikamoo', 'shikamo', 'shkamoo', 'shkamo'], r: () => 'Marahaba! 🙏' },
    { p: ['assalamu alaikum', 'assalamu alaykum', 'asalaam aleikum', 'asalamu aleikum', 'assalaam alaykum', 'salam alaikum', 'salaam alaykum', 'as salamu alaykum', 'asalam alekum', 'salamu alaykum', 'aslm', 'salaam aleikum'], r: () => 'Wa alaykum assalaam! 🙏' },
    { p: ['mambo vipi', 'mambo poa', 'mambo', 'vipi vipi', 'vipi', 'niaje niaje', 'niaje', 'sema', 'oya', 'mzuka', 'inakuaje', 'sasa vipi', 'sasa', 'wasup', 'wassup', 'whats up', 'sup'], r: () => 'Poa sana! 😊' },
    { p: ['habari za asubuhi', 'habari za mchana', 'habari za jioni', 'habari za leo', 'habari za saa hizi', 'habari za sahivi', 'habari za saahivi', 'habari yako', 'habari zako', 'habari zenu', 'habari', 'za saa hizi', 'za sahivi', 'za saahivi', 'za asubuhi', 'za mchana', 'za jioni', 'za leo', 'za siku', 'za kazi', 'hujambo', 'hamjambo', 'jambo bwana', 'jambo', 'salama', 'salaam', 'salam', 'salamu', 'shwari'], r: () => 'Nzuri sana, asante! 😊' },
    { p: ['marhaba', 'ahlan wa sahlan', 'ahlan'], r: () => 'Ahlan wa sahlan! 👋' },
    { p: ['bonjour', 'bonsoir', 'salut', 'coucou', 'bonne journee'], r: () => 'Bonjour ! 👋' },
    { p: ['hola', 'holla', 'holaa', 'buenos dias', 'buenas tardes', 'buenas noches', 'buenas', 'que tal'], r: () => '¡Hola! 👋' },
    { p: ['ola', 'oi', 'bom dia', 'boa tarde', 'boa noite', 'tudo bem'], r: () => 'Olá! 👋' },
    { p: ['guten tag', 'guten morgen', 'guten abend', 'hallo', 'servus', 'moin'], r: () => 'Hallo! 👋' },
    { p: ['ciao', 'buongiorno', 'buonasera', 'salve'], r: () => 'Ciao! 👋' },
    { p: ['sawubona', 'sanibonani', 'molo', 'dumela', 'muraho', 'amakuru', 'oli otya', 'bawo ni', 'bawo', 'ndewo', 'kedu', 'sannu', 'ina kwana', 'akwaaba', 'selam', 'iska warran', 'nabad', 'mhoro', 'mangwanani'], r: () => 'Hello and welcome! 👋' },
    { p: ['namaste', 'namaskar', 'ni hao', 'nihao', 'konnichiwa', 'annyeonghaseyo', 'annyeong', 'privet', 'zdravstvuyte', 'merhaba', 'shalom', 'hej', 'hei', 'ahoj', 'czesc', 'kumusta', 'xin chao', 'sawasdee', 'apa kabar', 'selamat pagi', 'halo', 'goedemorgen', 'goedendag', 'hoi'], r: () => 'Hello and welcome! 👋' },
    { p: ['good morning', 'good afternoon', 'good evening', 'good day', 'morning', 'evening', 'gm'], r: t => (/morning|gm/.test(t) ? 'Good morning' : /afternoon/.test(t) ? 'Good afternoon' : /evening/.test(t) ? 'Good evening' : tod()) + '! ☀️' },
    { p: ['hello there', 'hi there', 'hey there', 'hellow', 'hello', 'helo', 'hallo', 'hiii', 'hi', 'hey', 'heyy', 'heya', 'hiya', 'howdy', 'yo', 'greetings', 'wazzup'], r: () => 'Hi there! 👋' }
  ];
  const WELL = ['how are you doing', 'how are you', 'how are u', 'how r u', 'how r you', 'hows it going', 'how is it going', 'how do you do', 'how have you been', 'hope you are well', 'hope youre well',
    'uko aje', 'uko poa', 'uko fresh', 'uko salama', 'hali yako', 'hali gani', 'u hali gani', 'hali zenu', 'mzima', 'mko poa', 'mmeamkaje', 'umeamkaje', 'umeshindaje', 'mmeshindaje',
    'ca va', 'comment ca va', 'como estas', 'como esta', 'como vai', 'wie gehts', 'wie geht es', 'come stai', 'kaif halak', 'kef halak'];
  function greeting(text){
    const t = norm(text); let found = null, flen = 0, well = false, cut = [];
    for (const g of GREETS) for (const p of g.p){ const k = ' ' + p + ' '; if (t.includes(k) && p.length > flen){ found = g; flen = p.length; cut.push(p); } else if (t.includes(k)) cut.push(p); }
    for (const w of WELL) if (t.includes(' ' + w + ' ')){ well = true; cut.push(w); }
    if (!found && !well) return null;
    let rest = t; cut.sort((a, b) => b.length - a.length).forEach(p => { rest = rest.split(' ' + p + ' ').join(' '); });
    const left = rest.trim().split(' ').filter(w => w && !FILLER.has(w));
    const lead = ' ' + words(text).filter((w, i, a) => !(i < 2 && FILLER.has(w))).join(' ') + ' ';
    const atStart = cut.some(p => lead.startsWith(' ' + p + ' '));
    const line = (found ? found.r(t) : '') + (well ? (found ? ' ' : '') + 'I\'m doing well, thank you for asking.' : '');
    return { line, pure: left.length === 0, atStart };
  }

  function understand(text){
    const g = greeting(text);
    if (g && g.pure) return { kind: 'greet', html: `${g.line} Karibu <b>LINCASTLE TECHNOLOGIES</b>. I can tell you about our services, prices, how we work or where to find us — or connect you with Luqman on WhatsApp. How can I help you today?` };
    let r = rank(text);
    if (r.length > 1 && ['thanks', 'bye'].includes(r[0].item.id)) r = r.filter(x => !['thanks', 'bye'].includes(x.item.id));
    if (!r.length) return { kind: 'none', prefix: g && g.atStart ? g.line : '' };
    const SOLO = new Set(['incident', 'thanks', 'bye', 'bot']);
    const items = [r[0].item];
    const s2 = r[1];
    if (s2 && !SOLO.has(r[0].item.id) && !SOLO.has(s2.item.id) && s2.s >= 2) items.push(s2.item);
    return { kind: 'answer', items, prefix: g && g.atStart ? g.line : '' };
  }
  const match = text => { const u = understand(text); return u.kind === 'answer' ? u.items[0] : null; };
  function mergeChips(items){
    const seen = new Set(), out = [];
    items.flatMap(i => i.chips || []).forEach(c => { const k = c.label; if (!seen.has(k)){ seen.add(k); out.push(c); } });
    return out.slice(0, 6);
  }

  /* ---------- logging (anonymous, best effort) ---------- */
  const log = (question, answered, handoff) => {
    try { if (window.LDB && LDB.sb) LDB.sb.from('chat_questions').insert({ question: String(question).slice(0, 500), answered, handoff }).then(() => {}, () => {}); } catch (_) {}
  };

  /* ---------- UI ---------- */
  const root = document.createElement('div');
  root.className = 'lc-chat';
  root.innerHTML = `
    <button class="lc-launch" aria-label="Open chat" aria-expanded="false" aria-controls="lc-panel">
      <svg class="i-open" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01"/></svg>
      <svg class="i-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
    <section class="lc-panel" id="lc-panel" role="dialog" aria-modal="false" aria-label="LINCASTLE assistant" hidden>
      <header class="lc-head">
        <span class="lc-mark"><svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><rect x="14" y="14" width="72" height="72" rx="14" transform="rotate(45 50 50)" fill="#c8102e"/><g transform="translate(19.5 25.5) scale(.43)"><path fill="#fff" d="M38 10c6-3 15-2 19 1 2 6 1 14 0 22-1 15 0 31 1 46 0 6 1 11-1 15-5 2-13 2-19 0-3-6-2-14-2-21 0-17-1-33-1-49 0-5 0-10 3-14z"/><path fill="#fff" d="M36 88c10-3 24-4 38-4 11 0 22 1 33 4 3 2 4 6 2 9-4 3-10 2-15 2-14 0-28 1-42 3-5 1-11 2-15-1-3-3-4-10-1-13z"/><path fill="#c8102e" opacity=".35" d="M44 20c1 18 0 40 1 62l-2 0c-1-22 0-44 0-62z M50 16c1 22 1 46 2 70l-1.6 0c-1-24-1-48-1.4-70z"/><path fill="#c8102e" opacity=".3" d="M56 92c14-1 30-1 46 1l0 1.6c-16-1.6-32-1.6-46-1z"/><circle cx="113" cy="86" r="2.4" fill="#fff"/><circle cx="117" cy="92" r="1.5" fill="#fff"/></g></svg></span>
        <div><b>LINCASTLE Assistant</b><small>Instant answers · Luqman on WhatsApp</small></div>
        <button class="lc-x" aria-label="Close chat">×</button>
      </header>
      <div class="lc-log" role="log" aria-live="polite"></div>
      <div class="lc-chips"></div>
      <form class="lc-form" autocomplete="off">
        <label class="lc-sr" for="lc-input">Type your question</label>
        <input id="lc-input" maxlength="300" placeholder="Type your question…">
        <button aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
      </form>
      <a class="lc-wa" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.1 5.1 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>Chat with Luqman on WhatsApp</a>
    </section>`;
  document.body.appendChild(root);
  const old = document.getElementById('wa'); if (old) old.remove();   // the chat replaces the plain WhatsApp bubble

  const launch = $('.lc-launch', root), panel = $('.lc-panel', root), logEl = $('.lc-log', root),
        chipsEl = $('.lc-chips', root), form = $('.lc-form', root), input = $('#lc-input', root), waBtn = $('.lc-wa', root);
  let lastQ = '', started = false;

  const waLink = q => WA + '?text=' + encodeURIComponent(q
    ? `Hello LINCASTLE TECHNOLOGIES, I was chatting on your website. My question: ${q}`
    : 'Hello LINCASTLE TECHNOLOGIES, I would like to talk to Luqman about your services.');
  const refreshWa = () => { waBtn.href = waLink(lastQ); };
  waBtn.addEventListener('click', () => log(lastQ || '(opened WhatsApp)', true, true));

  function bubble(html, who){
    const d = document.createElement('div'); d.className = 'lc-msg ' + who;
    if (who === 'me') d.textContent = html; else d.innerHTML = html;
    logEl.appendChild(d); logEl.scrollTop = logEl.scrollHeight; return d;
  }
  function chips(list){
    chipsEl.innerHTML = '';
    list.forEach(c => {
      const el = c.href ? document.createElement('a') : document.createElement('button');
      el.className = 'lc-chip' + (c.q === '__handoff__' ? ' lc-handoff' : '');
      el.textContent = c.label;
      if (c.href){ el.href = c.href; el.addEventListener('click', () => { if (c.href.startsWith('#')) close(); }); }
      else el.addEventListener('click', () => c.q === '__handoff__' ? handoff() : send(c.q, c.label));
      chipsEl.appendChild(el);
    });
  }
  function typing(cb){
    const t = bubble('<span class="lc-dots"><i></i><i></i><i></i></span>', 'bot');
    setTimeout(() => { t.remove(); cb(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
  }
  function handoff(){
    bubble('Talk to Luqman', 'me');
    typing(() => {
      bubble(`Tap below to open WhatsApp — ${lastQ ? 'your question is already typed in' : 'your message is ready to send'}. Luqman replies personally.<a class="lc-inline-wa" href="${waLink(lastQ)}" target="_blank" rel="noopener">Open WhatsApp →</a>`, 'bot');
      $('.lc-inline-wa', logEl.lastElementChild)?.addEventListener('click', () => log(lastQ || '(talk to Luqman)', true, true));
      chips([ask('Ask something else', 'what services do you offer'), QUOTE]);
    });
  }
  function send(q, shown){
    q = String(q || '').trim(); if (!q) return;
    bubble(shown || q, 'me');
    const u = understand(q);
    if (!shown && u.kind !== 'greet') { lastQ = q; refreshWa(); }
    typing(() => {
      const pre = u.prefix ? `<span class="lc-pre">${u.prefix}</span>` : '';
      if (u.kind === 'greet'){ bubble(u.html, 'bot'); chips(START_CHIPS); if (!shown) log(q, true, false); return; }
      if (u.kind === 'answer'){
        bubble(pre + u.items.map(i => i.a).join('<hr class="lc-hr">'), 'bot');
        chips(u.items.length > 1 ? [...mergeChips(u.items).filter(c => c !== TALK && c !== QUOTE).slice(0, 3), QUOTE, TALK] : (u.items[0].chips || START_CHIPS));
        if (!shown) log(q, true, false);
        return;
      }
      bubble(`${pre}I don't have a ready answer for that one. Luqman can answer it directly — tap <b>Talk to Luqman</b> and your question will already be typed into WhatsApp. You can also ask me about <b>CCTV</b>, <b>cybersecurity</b>, <b>solar</b>, <b>fleet tracking</b>, <b>prices</b> or <b>our location</b>.`, 'bot');
      chips([TALK, ask('Our services', 'what services do you offer'), QUOTE]);
      log(q, false, false);
    });
  }
  function open(){
    panel.hidden = false; root.classList.add('open'); launch.setAttribute('aria-expanded', 'true'); launch.setAttribute('aria-label', 'Close chat');
    if (!started){
      started = true; refreshWa();
      bubble('Karibu! 👋 I\'m the LINCASTLE assistant. Ask me about our services, pricing, how we work or where we are — or chat with Luqman directly on WhatsApp.', 'bot');
      chips(START_CHIPS);
    }
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  }
  function close(){ panel.hidden = true; root.classList.remove('open'); launch.setAttribute('aria-expanded', 'false'); launch.setAttribute('aria-label', 'Open chat'); }
  launch.addEventListener('click', () => panel.hidden ? open() : close());
  $('.lc-x', root).addEventListener('click', () => { close(); launch.focus(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden){ close(); launch.focus(); } });
  form.addEventListener('submit', e => { e.preventDefault(); const q = input.value; input.value = ''; send(q); });

  window.LincastleChat = { open, close, match, understand };
})();
