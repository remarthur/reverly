# Northwind Systems — corporate website

A six-page marketing site with email login, a gated members area, and hooks for a
cloud database and file storage. Plain HTML, CSS and JavaScript — no build step,
no framework. Open the folder and it runs.

---

## 1. Open it in VS Code

```
File → Open Folder…  →  C:\Users\Rem\WorkBuddy AI\2026-12-12-21-22-00
```

Then serve it locally (recommended — `file://` blocks a few browser APIs the
members area relies on):

**Option A — VS Code Live Server**
Install the *Live Server* extension, right-click `index.html`, choose
**Open with Live Server**.

**Option B — terminal**
```bash
npm start
```
Then open <http://localhost:4173>. (Needs Node.js. No `npm install` required —
there are zero dependencies.)

---

## 2. What's in the folder

```
index.html            Home — hero, client strip, capabilities, stats, testimonial
about.html            About us — story, principles, 25-year timeline, leadership
products.html         Products & services — 3 product blocks, services, plan comparison
contact.html          Contact — validated inquiry form, office details, careers
login.html            Sign in / create account / email verification
members.html          Gated area — overview, library, files, inquiries, profile

css/styles.css        The whole design system (one file, CSS custom properties)
js/config.js          Branding, contact details, cloud keys, upload limits
js/backend.js         Data layer — swaps between cloud and demo automatically
js/site.js            Shared header, footer, nav, toasts, session helpers
js/../assets/workbuddy-cloud-sdk.js   Vendored cloud SDK (browser build)

assets/*.jpg          Photography (optimised, ~800 KB total)
database/schema.sql   Tables + row-level security policies + seed data
```

---

## 3. Rebranding

Everything company-specific lives in `js/config.js` under `window.SITE` — name,
tagline, emails, phone, address, opening hours. Change those values and the
header, footer, contact page and page titles follow.

Longer prose lives directly in the HTML. Each page is self-contained and
commented in sections, so you can edit copy in place.

---

## 4. Current state: demo mode

> The site is **complete and working**, but it is running in **demo mode**.

Accounts, inquiries and uploaded files are stored in the browser's
`localStorage` — they survive reloads on the same browser, but they do **not**
reach a server, and they won't appear on another device. The login and contact
pages show a small banner stating this, so nothing silently pretends to be saved.

Why: the cloud environment needs a one-time confirmation to provision, and that
dialog was dismissed on every attempt. Nothing was faked to work around it.

### Switching to the real cloud backend

1. Provision the environment through the cloud-service flow and copy the
   `publicConfig` values it returns.
2. Paste them into `js/config.js`:

   ```js
   window.CLOUD_CONFIG = {
     endpoint: 'https://<your-endpoint>',
     publishableKey: 'wbpk_<your-key>',
     oauthRelayBaseUrl: '',
   };
   ```

   The switch is automatic: `js/backend.js` checks for a non-empty endpoint plus
   a key starting with `wbpk_` and, when both are present, uses the real SDK for
   auth, database and storage instead of the local stand-in.
3. Apply `database/schema.sql` to the environment's SQL editor. It creates the
   three tables with row-level security and seeds the members library.
4. Reload. The demo banner disappears and signups become real accounts.

**Tables created by the schema**

| Table | Access |
| --- | --- |
| `profiles` | One row per user, readable and writable only by its owner |
| `inquiries` | Anyone may insert (public contact form); only the owner may read back |
| `member_resources` | Public read catalogue; writes restricted to the owner |

Every table uses `owner_id TEXT NOT NULL DEFAULT auth.uid()` so the database
decides ownership. The client never sends an owner id — see the comment in
`contact.html` where the inquiry is posted.

---

## 5. What works today

- Six pages, responsive from 390 px up, checked on desktop and mobile.
- Sign up → email verification step → members area → library → file upload →
  profile update → sign out → gated redirect → sign in again.
- Contact form with inline field validation and success state.
- Upload guardrails: 10 MB cap and a MIME allow-list, enforced in the UI and
  mirrored in the storage policy.
- Mobile navigation drawer with account actions moved inside it.
- No console errors in the full flow.

## 6. Deploying

The folder is a static site, so any static host works — Netlify, Vercel, GitHub
Pages, Cloudflare Pages, S3, or plain nginx. Upload the folder contents as-is
(no build command, no output directory). If you deploy under a subpath rather
than a domain root, the relative asset paths keep working unchanged.

---

Questions about a specific page or the data layer — the code is commented by
section, and `js/backend.js` has a header block explaining the two implementations.
