# LINCASTLE TECHNOLOGIES — website

Live at **https://lincastlelm-source.github.io/** (GitHub Pages, `main` branch).

The original design, red diamond L logo, wordmark and sections are unchanged. The upgrade adds:

- **Selected Work** and **Insights** sections, loaded from the database
- A **consultation form**: enquiries are saved to the database, with a WhatsApp/email fallback
- The founder photo, real contact details, a WhatsApp button and a PDPA 2022 privacy notice
- **`/admin/`**: a private dashboard for enquiries (status, notes, CSV export, one-tap reply) and for adding or editing projects and articles

## Backend — Supabase (free plan)
- Project: `lincastle` (`ykraqenpfyskbdewmynq`, eu-central-1), organisation `lincastle-technologies`
- `assets/js/config.js` holds the project URL and the **publishable** key. It is safe to be public: row-level security only lets visitors submit enquiries and read published content.
- Never put the `service_role` / secret key in this repo.
- Schema and security rules: `supabase/schema.sql` (already applied).
- Admins: users listed in `public.admins`. Add a user in Supabase → Authentication → Users, then:
  ```sql
  insert into public.admins (user_id, email)
  select id, email from auth.users where email = 'you@example.com';
  ```
- Free-plan note: Supabase pauses a project after about a week with no database activity. Restore it from the dashboard; no data is lost.

## Editing
- Projects and articles: use `/admin/`; no code changes needed.
- Contact details: `assets/js/config.js`. Capabilities and the rest of the page: `index.html`.
- If the database is unreachable, the site falls back to `data/seed.json`.
