-- Lincastle seed content. Run AFTER schema.sql. Re-running updates rows by slug.

insert into public.projects (slug,title,client,category,division,year,status,summary,body,tags,metrics,cover_url,featured,published,sort_order)
values ($lc$four-site-cctv-security-assessment$lc$,$lc$Four-site CCTV security assessment$lc$,$lc$Commercial & residential portfolio (under NDA)$lc$,$lc$Security Assessment$lc$,$lc$cyber$lc$,2026,$lc$completed$lc$,$lc$Independent assessment of 34 cameras across a head office, a retail store, a storage facility and a private residence, with a risk-rated report for every site and a consolidated portfolio report.$lc$,$lc$## The brief

The owner of a four-site portfolio wanted an independent view of how well their CCTV estate actually protected people, stock and premises — and what to fix first.

## What we did

- Built a 12-phase assessment methodology aligned to **IEC 62676**, **IEC 62443**, **ISO/IEC 27001** and Tanzania's **Personal Data Protection Act 2022**
- Built a mobile field checklist (Pass / Gap / N/A per control) used on site at all four locations
- Assessed **34 cameras** end to end: coverage, recording, NVR access control, power resilience, maintenance and incident handling

## What we found

Cross-cutting issues appeared at every site: a shared pattern-based NVR login, coverage blind spots, failing backup power at head office, no maintenance records and no incident-reporting procedure at most locations.

## The outcome

Five branded reports — one per site and one portfolio view — each with a bottom-line verdict, risk-rated findings (Critical to Low) and recommendations grouped by cost tier, from no-cost quick wins to capital upgrades.$lc$,array[$lc$CCTV$lc$,$lc$IEC 62676$lc$,$lc$PDPA 2022$lc$,$lc$Risk assessment$lc$]::text[],$lc$[{"label": "Sites", "value": "4"}, {"label": "Cameras assessed", "value": "34"}, {"label": "Reports delivered", "value": "5"}]$lc$::jsonb,null,true,true,1)
on conflict (slug) do update set title=excluded.title,client=excluded.client,category=excluded.category,division=excluded.division,year=excluded.year,status=excluded.status,summary=excluded.summary,body=excluded.body,tags=excluded.tags,metrics=excluded.metrics,featured=excluded.featured,published=excluded.published,sort_order=excluded.sort_order;

insert into public.projects (slug,title,client,category,division,year,status,summary,body,tags,metrics,cover_url,featured,published,sort_order)
values ($lc$diamold-real-estate-digital-presence$lc$,$lc$Diamold — real estate brand & website$lc$,$lc$Diamold Real Estate$lc$,$lc$Web & Digital$lc$,$lc$smart$lc$,2026,$lc$ongoing$lc$,$lc$Taking a real estate company online: brand direction, colour system and a website built to present listings and win enquiries.$lc$,$lc$## The brief

Diamold — named for *Diamonds and Gold* — is a real estate company going digital and needed a credible online presence from the ground up.

## What we are doing

- Brand direction and an **Emerald Estate** colour system: deep emerald, antique gold and ivory
- A responsive website to present the company and its properties
- Online presence set-up so enquiries reach the team directly

*This engagement is in progress.*$lc$,array[$lc$Branding$lc$,$lc$Website$lc$,$lc$Real estate$lc$]::text[],$lc$[]$lc$::jsonb,null,true,true,2)
on conflict (slug) do update set title=excluded.title,client=excluded.client,category=excluded.category,division=excluded.division,year=excluded.year,status=excluded.status,summary=excluded.summary,body=excluded.body,tags=excluded.tags,metrics=excluded.metrics,featured=excluded.featured,published=excluded.published,sort_order=excluded.sort_order;

insert into public.projects (slug,title,client,category,division,year,status,summary,body,tags,metrics,cover_url,featured,published,sort_order)
values ($lc$security-privacy-starter-pack$lc$,$lc$Security & Privacy Starter Pack$lc$,$lc$Small businesses, internationally$lc$,$lc$Policies & Governance$lc$,$lc$cyber$lc$,2026,$lc$live$lc$,$lc$A productised set of security policies and an incident response plan that gives small businesses a working governance baseline in days, not months.$lc$,$lc$## The problem

Small businesses are asked by clients, insurers and regulators for security policies they don't have — and can't afford a months-long consulting engagement to write.

## The product

A fixed-scope pack of tailored documents:

- Information security policy
- Acceptable use, access control and password standards
- Data protection and privacy policy
- An incident response plan with roles, escalation and contact sheets

Offered in three tiers so a business can start small and grow into a fuller programme.$lc$,array[$lc$Policies$lc$,$lc$Incident response$lc$,$lc$SMEs$lc$]::text[],$lc$[{"label": "Service tiers", "value": "3"}]$lc$::jsonb,null,false,true,3)
on conflict (slug) do update set title=excluded.title,client=excluded.client,category=excluded.category,division=excluded.division,year=excluded.year,status=excluded.status,summary=excluded.summary,body=excluded.body,tags=excluded.tags,metrics=excluded.metrics,featured=excluded.featured,published=excluded.published,sort_order=excluded.sort_order;

insert into public.projects (slug,title,client,category,division,year,status,summary,body,tags,metrics,cover_url,featured,published,sort_order)
values ($lc$pact-open-source-android-app$lc$,$lc$PACT — privacy-first Android app$lc$,$lc$Lincastle Labs · open source$lc$,$lc$Software$lc$,$lc$smart$lc$,2026,$lc$live$lc$,$lc$An offline-first behavioural coaching app that runs entirely on the device — no internet permission, no account, no server. Published free under GPLv3.$lc$,$lc$## Why we built it

Most habit apps harvest data. PACT proves a useful app can be built with **zero data leaving the phone**.

## How it works

Goals become recurring behaviours with scheduled check-ins answered *Commit*, *Recover* or *Pass*. The core idea: success is returning to the behaviour, not never missing.

## Engineering

- No `INTERNET` permission — enforced at the Android manifest level
- No account, no analytics, no server
- Signed releases with published SHA-256 fingerprints so anyone can verify the build
- Source code public under **GPLv3**

[View the source on GitHub](https://github.com/lincastlelm-source/pact)$lc$,array[$lc$Android$lc$,$lc$Privacy by design$lc$,$lc$Open source$lc$]::text[],$lc$[{"label": "Data sent off-device", "value": "0 bytes"}]$lc$::jsonb,null,true,true,4)
on conflict (slug) do update set title=excluded.title,client=excluded.client,category=excluded.category,division=excluded.division,year=excluded.year,status=excluded.status,summary=excluded.summary,body=excluded.body,tags=excluded.tags,metrics=excluded.metrics,featured=excluded.featured,published=excluded.published,sort_order=excluded.sort_order;

insert into public.projects (slug,title,client,category,division,year,status,summary,body,tags,metrics,cover_url,featured,published,sort_order)
values ($lc$budget-soc-reference-build$lc$,$lc$Budget SOC reference build$lc$,$lc$Lincastle Labs · R&D$lc$,$lc$Security Operations$lc$,$lc$cyber$lc$,2026,$lc$ongoing$lc$,$lc$A lab-proven security operations stack — Proxmox, Security Onion and Wazuh — designed to give mid-sized organisations real detection capability on modest hardware.$lc$,$lc$## The goal

Show that an organisation without an enterprise budget can still run serious network and endpoint monitoring.

## The stack

- **Proxmox VE** virtualisation on a single commodity tower
- **Security Onion** for network security monitoring, with a dedicated capture NIC passed through to the VM
- **Wazuh** for endpoint detection, file integrity and vulnerability inventory
- Automation experiments with n8n and locally hosted AI for alert triage

## Why it matters for clients

Every design decision is tested in our lab first, so client deployments are sized and configured from experience, not vendor datasheets.$lc$,array[$lc$SOC$lc$,$lc$Security Onion$lc$,$lc$Wazuh$lc$,$lc$Proxmox$lc$]::text[],$lc$[]$lc$::jsonb,null,false,true,5)
on conflict (slug) do update set title=excluded.title,client=excluded.client,category=excluded.category,division=excluded.division,year=excluded.year,status=excluded.status,summary=excluded.summary,body=excluded.body,tags=excluded.tags,metrics=excluded.metrics,featured=excluded.featured,published=excluded.published,sort_order=excluded.sort_order;

insert into public.projects (slug,title,client,category,division,year,status,summary,body,tags,metrics,cover_url,featured,published,sort_order)
values ($lc$lincastle-brand-system$lc$,$lc$Lincastle brand & sales collateral$lc$,$lc$Lincastle Technologies$lc$,$lc$Web & Digital$lc$,$lc$smart$lc$,2026,$lc$completed$lc$,$lc$A complete identity rollout for our own firm — a 20-page service brochure in screen and print-ready editions, business cards and this website.$lc$,$lc$We hold our own brand to the same standard we deliver for clients.

- A 20-page A4 brochure covering both divisions, in a screen edition with tappable contacts and a print edition with 3 mm bleed
- Business cards prepared for standard print production
- This website, with a secure enquiry pipeline and content managed from a private dashboard$lc$,array[$lc$Branding$lc$,$lc$Print$lc$,$lc$Website$lc$]::text[],$lc$[{"label": "Brochure pages", "value": "20"}]$lc$::jsonb,null,false,true,6)
on conflict (slug) do update set title=excluded.title,client=excluded.client,category=excluded.category,division=excluded.division,year=excluded.year,status=excluded.status,summary=excluded.summary,body=excluded.body,tags=excluded.tags,metrics=excluded.metrics,featured=excluded.featured,published=excluded.published,sort_order=excluded.sort_order;

insert into public.posts (slug,title,excerpt,body,tags,cover_url,published,published_at)
values ($lc$pdpa-2022-what-smes-must-do$lc$,$lc$Tanzania's PDPA 2022: what every small business must do now$lc$,$lc$If you collect a customer's name and phone number, the Personal Data Protection Act applies to you. Here is a practical starting checklist.$lc$,$lc$Tanzania's **Personal Data Protection Act, 2022** applies to almost every business that collects information about people — customers, staff, visitors on CCTV. Many owners assume it only affects banks and telecoms. It doesn't.

## Five things to do first

1. **Know what you collect.** List every place personal data enters the business: forms, WhatsApp, CCTV, payroll, CRM.
2. **Register where required.** Data controllers and processors must register with the Personal Data Protection Commission.
3. **Tell people.** Put up CCTV signage and give customers a short privacy notice explaining what you collect and why.
4. **Limit access.** Shared logins and default passwords are the most common gap we find. Give every person their own account.
5. **Plan for a breach.** Decide today who investigates, who decides, and who tells affected people if data is lost.

## Where to start

You don't need a 100-page programme. A clear policy set, an access review and an incident plan cover most of the practical risk for a small organisation.

*This article is general guidance, not legal advice.*$lc$,array[$lc$PDPA$lc$,$lc$Compliance$lc$,$lc$SMEs$lc$]::text[],null,true,$lc$2026-11-20T09:00:00+03:00$lc$::timestamptz)
on conflict (slug) do update set title=excluded.title,excerpt=excluded.excerpt,body=excluded.body,tags=excluded.tags,published=excluded.published,published_at=excluded.published_at;

insert into public.posts (slug,title,excerpt,body,tags,cover_url,published,published_at)
values ($lc$cctv-mistakes-we-keep-finding$lc$,$lc$Five CCTV mistakes we keep finding on site$lc$,$lc$Cameras on the wall don't mean you're protected. These are the gaps that show up again and again in our assessments.$lc$,$lc$We assess CCTV systems for homes, shops, warehouses and offices. The same weaknesses appear almost everywhere.

## 1. One shared login for everything

A single pattern or password shared by owner, managers and installer means you can never tell who viewed or deleted footage. Give each person their own account.

## 2. Blind spots at the places that matter

Cameras are often placed where cabling is easy, not where risk is. Entrances, cash points and stock rooms deserve a coverage check.

## 3. Backup power that no longer works

UPS batteries age quietly. A four-year-old battery may give you seconds, not hours — and the NVR goes dark exactly when power is cut.

## 4. No maintenance records

If only the original installer knows how the system was built, you depend on one person. Keep a simple record of devices, passwords custody and service visits.

## 5. No plan for an incident

Who exports the footage? Who calls the police? How long is video kept? Write it down before you need it.

**Want an independent view of your system?** Our assessments come with a risk-rated report and fixes grouped by cost.$lc$,array[$lc$CCTV$lc$,$lc$Physical security$lc$]::text[],null,true,$lc$2026-11-12T09:00:00+03:00$lc$::timestamptz)
on conflict (slug) do update set title=excluded.title,excerpt=excluded.excerpt,body=excluded.body,tags=excluded.tags,published=excluded.published,published_at=excluded.published_at;

insert into public.posts (slug,title,excerpt,body,tags,cover_url,published,published_at)
values ($lc$sizing-solar-honestly$lc$,$lc$Why honest sizing matters more than panel brand in solar$lc$,$lc$Most disappointing solar systems aren't badly made — they're badly sized. A load assessment is where good solar starts.$lc$,$lc$Clients often ask which panel brand is best. The more important question is: **how much energy do you actually use, and when?**

## What goes wrong

- Batteries sized for daytime loads, then asked to run a fridge and lights all night
- Inverters that can't handle the start-up surge of pumps or compressors
- No monitoring, so nobody notices a failing string for months

## How we do it

We start with a **load assessment**: every appliance, its power draw and its hours of use. From that we size panels, storage and inverter — and we tell you plainly what the system will and won't do in the rainy season.

Intelligent inverters and remote monitoring then let you see production, storage and consumption from your phone.$lc$,array[$lc$Solar$lc$,$lc$Energy$lc$]::text[],null,true,$lc$2026-11-05T09:00:00+03:00$lc$::timestamptz)
on conflict (slug) do update set title=excluded.title,excerpt=excluded.excerpt,body=excluded.body,tags=excluded.tags,published=excluded.published,published_at=excluded.published_at;
