# NOVARISE-DZ — Rise Beyond Code

Multilingual (EN / FR / AR + RTL) agency portfolio with a fixed full-screen background and a password-protected `/admin` content dashboard. Fully static — no backend, no CDN requests, works offline and on GitHub Pages.

## Preview locally

```powershell
python -m http.server 8080
```

Then open:

- Site: <http://localhost:8080/>
- Admin: <http://localhost:8080/admin/> (password is set privately in `src/content.js` as a salted digest and can be changed in **Settings → Change Admin Password**)

> Serve over HTTP rather than double-clicking `index.html` so that `/admin/` links and `localStorage` share one origin.

## Features

- **Fixed full-screen background** (`position: fixed; inset: 0`) that stays still while sections scroll above it. A light `#0B0E1A` veil (35–45% opacity, no blur on non-card areas) lets the developer workspace artwork shine clearly, with a subtle darkening on scroll. Headings and body copy use `text-shadow` and high-contrast white/cyan highlights, while cards and forms sit on more opaque (`rgba(11,14,26,.75)`) glass panels for crisp legibility.
- **Instant EN / FR / AR switcher** with full RTL layout and Arabic fonts (Cairo / Tajawal) for Arabic, Space Grotesk / Inter for EN/FR.
- **Dynamic sections**: hero, floating metrics bar, a **6-card creative services grid** (`01 Logo & Label Creation`, `02 Poster Design`, `03 Photo and Video Editing`, `04 Motion Graphics & Animation`, `05 Website Creation`, `06 Online Store`), a separate **B2B / Systems** block for **Nova Ops Intelligence** (*"Automated reporting workspace turning scattered spreadsheets into real-time KPIs."*), filterable **Portfolio** (`All / Web Apps / E-Commerce / UI/UX / SaaS / Graphic Design`), testimonials slider, contact/estimator form, footer with social links. The Process section and its header/footer links have been removed. Every service card and the B2B block can be enabled/disabled from `/admin → Services`; disabled items are completely hidden from the public site.
- **Ambient music player**: unobtrusive floating control in the bottom corner with Play/Pause, Mute/Unmute, and volume slider (localized in EN/FR/AR). It **never autoplays** — playback starts only when a visitor clicks Play. Ships with **NordicViking Music — Fólkvangr** preloaded at `assets/audio/track.mp3` (replace this file with your own song anytime). Configure the track in `/admin → Settings → Ambient Music` using a local path (`audio/track.mp3`, `/audio/track.mp3`, `assets/audio/track.mp3`) or an `https://` URL, toggle it on/off, and preview it before saving.
- **Graphic Design showcase & filter** (`Graphisme` / `الإنفوغراف`): dedicated category with sub-type badges (`Logo`, `Mockup`, `Poster`, `Print` — `شعار`, `موكاب`, `ملصق`, `مطبوعات`), deliverable tags, aspect-ratio-aware cards (1:1 logos, 3:4 posters, 4:5 print, 4:3 mockups) and a full-size lightbox (click card/zoom icon, `Esc` or backdrop to close). Managed from the admin **Graphic Design** tab (add/edit/delete, reorder up/down, image URL or local upload, EN/FR/AR title & description, sub-type and deliverables).
- **Public reviews + moderation + anti-spam**: visitors can click **Add Your Review / Laisser un avis / أضف رأيك** in the reviews section and submit name, role/company, 1–5 star rating, and comment (no login). A hidden honeypot field, submission debounce, and a 30-second per-browser cooldown deter spam. Submissions are saved with status `pending` and are **not shown publicly** until approved. In admin **Reviews Moderation** you can filter by status (`pending` / `approved` / `rejected`), approve, reject, edit, feature/unfeature, delete visitor reviews, or manually add/remove testimonials. Only `approved` reviews appear in the public slider (featured first).
- **Pricing transparency note & flexible budget**: a trilingual note (*"Pricing varies based on the scope of work and remains largely reasonable and negotiable."* / *« Les tarifs varient selon la portée du projet et restent globalement raisonnables et négociables. »* / *« تختلف الأسعار حسب طبيعة العمل وحجم المشروع، وهي في الغالب منطقية وقابلة للتفاوض. »*) appears in the **Services** and **Contact & Estimator** sections. Edit it in `/admin → Settings → Pricing Notice` (EN / FR / AR), with a one-click restore to the default. The estimator's budget selector includes a **Flexible / To discuss** (`Flexible / À discuter` / `مرن / لنناقشها معاً`) option, which is saved in the leads inbox.
- **Contact Settings tab in `/admin`**: edit and save primary email, phone/WhatsApp (plus optional WhatsApp link), location/availability note and response-time badge in EN/FR/AR, and social links (GitHub, LinkedIn, X/Twitter, Behance). Saved changes appear immediately on the public contact section and footer.
- **Admin dashboard** at `admin/index.html`: login gate + Add / Edit / Delete for services, **Portfolio** items (stored under the existing `projects` data key so existing backups/content stay compatible), graphic design, and reviews, plus leads inbox, contact/audio settings, password/settings and JSON export/import/reset. Changes save to `localStorage` (`novarise_cms_v2`) and sync live across open tabs on the same origin.

## Deploy to GitHub Pages

All asset paths are relative and `.nojekyll` is included, so the folder works both at `https://<username>.github.io/<repo>/` and at a custom domain.

### Option A — Upload in the browser (no Git needed)

1. Create a new public (or private with Pro) repository on GitHub named e.g. `novarise`.
2. Repo **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Choose branch `main` and folder `/ (root)`, then **Save**.
4. In the repo, click **Add file → Upload files**, select **all files inside `novarise/`** (including `index.html`, `admin/`, `assets/`, `.nojekyll`), and commit.
5. Wait ~1 minute; your site is at `https://<username>.github.io/novarise/` and admin at `https://<username>.github.io/novarise/admin/`.

### Option B — Git CLI

```bash
cd path/to/novarise
git init
git add .
git commit -m "Deploy Novarise site and admin"
git branch -M main
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

Then enable **Settings → Pages → Source: Deploy from a branch → main / (root)**.

## Deploy to Render

`server.py` is a zero-dependency Python static server that reads `PORT` from the environment and serves `index.html`, `admin/index.html`, and `assets/`. A `render.yaml` Blueprint is included.

**Render settings (Web Service → Python):**

- Root Directory: leave blank (repo root, where `server.py` lives)
- Build Command: `pip install -r requirements.txt`
- Start Command: `python server.py`
- Health Check Path: `/`

Or use **New + → Blueprint** and select the repo containing `render.yaml` — the settings above are applied automatically.

> If Render reports `can't open file '/opt/render/project/src/server.py'`, the repository root is `novarise/` and `server.py` / `render.yaml` were not committed. Commit those files at the repo root (not inside a nested `novarise/` folder), or set **Root Directory** to the folder that contains `server.py`.

## Important note about the admin

The admin login and CMS use client-side `localStorage` — ideal for a demo/portfolio, but **not secure for production** (anyone can inspect or clear browser storage, and the password lives in `assets/js/content.js`). Also note that pending visitor reviews, contact-settings edits, and admin content changes are stored per browser on each visitor's own device — they are **not shared across different visitors/devices** without a backend database. For a real private CMS and shared reviews/contact settings, connect to a server-side database and authentication, and send the contact form to a real email/API endpoint.
