/* =====================================================================
   Lincastle site configuration — the ONLY file you need to edit.
   Supabase → Project Settings → API (or "Connect"):
     SUPABASE_URL      = Project URL          (https://xxxx.supabase.co)
     SUPABASE_ANON_KEY = anon / publishable key (safe to publish; RLS protects data)
   NEVER put the service_role / secret key here.
   Leave both empty and the site still works using data/seed.json,
   but the quote form will fall back to WhatsApp/email.
   ===================================================================== */
window.LINCASTLE_CONFIG = {
  SUPABASE_URL: "https://ykraqenpfyskbdewmynq.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_evHnRnadlqMFwOuRbzCWbg_6jcK_S2S",

  company: {
    name: "LINCASTLE TECHNOLOGIES",
    phone: "+255 743 882 882",
    phoneHref: "tel:+255743882882",
    whatsapp: "https://wa.me/255743882882",
    email: "info@lincastle-technologies.co.tz",
    office: "Outbound Road, Magomeni Mapipa, Dar es Salaam, Tanzania",
    hours: "Mon – Sat · 08:00 – 18:00 EAT"
  }
};
