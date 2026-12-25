# Deploy HeatPrint DZ — simple steps

This site is static files + Netlify Functions. The database is **Netlify Blobs** (built in, free, no setup, no keys).
You only need a GitHub account, a Netlify account, and the `site/` folder.

---

## 1. Put the folder on GitHub

1. Create a free account on github.com.
2. Click **+ → New repository**. Name it `heatprint-dz`. Choose **Private** or **Public**. Click **Create repository**.
3. Upload the files of the `site/` folder to the root of the repository:
   - Easy way: on the repo page, click **Add file → Upload files**, then drag the **contents** of `site/` (not the folder itself). Do not upload `node_modules/`.
   - Or with Git:
     ```bash
     cd site
     git init
     git add .
     git commit -m "HeatPrint DZ website"
     git branch -M main
     git remote add origin https://github.com/YOUR-NAME/heatprint-dz.git
     git push -u origin main
     ```
4. Check: the repo root must show `index.html`, `admin.html`, `netlify.toml`, `netlify/`, `js/`, `css/`, `assets/`, `data/`.

> Do not upload the big source folder with 20 000 design files. Only `site/` is needed.

---

## 2. Connect Netlify

1. Create a free account on netlify.com (use **Log in with GitHub**).
2. Click **Add new site → Import an existing project → GitHub**.
3. Choose your repository `heatprint-dz`.
4. Set the fields:
   - **Branch to deploy:** `main`
   - **Base directory:** leave empty (or `site` if you uploaded the whole project folder that contains `site/`)
   - **Build command:** leave empty
   - **Publish directory:** `.` (if Base directory is empty) — or `site` (if Base directory is empty and `site/` is a subfolder of the repo)
   - **Functions directory:** `netlify/functions` (Netlify reads it from `netlify.toml`)
5. Click **Deploy site**. Wait about 1 minute.
6. Your site is live at `https://random-name.netlify.app`. You can rename it in **Site configuration → Change site name**.

Check these pages:
- `https://your-site.netlify.app` → shop
- `https://your-site.netlify.app/admin` → admin login

---

## 3. Database (Netlify Blobs) — nothing to do

- No database to create. No connection string. No keys.
- Netlify Blobs starts automatically when the site runs on Netlify.
- It stores: **requests/orders** (with files), **site settings** (designs, products, prices, promos, texts).
- If the site runs outside Netlify (local preview), the admin uses the browser storage (demo mode).
- Files uploaded by clients stay in Blobs, or go to Cloudinary if you add Cloudinary keys (step 5).

---

## 4. First admin login

1. Open `https://your-site.netlify.app/admin`.
2. Password: `admin123`
3. Go to **Paramètres → Changer le mot de passe admin** and set a strong password.
4. Go to **Contenu** and replace the placeholder contacts:
   - phone `0550 00 00 00`
   - WhatsApp `213550000000`
   - email `contact@heatprint-dz.com`
   - address `Alger, Algérie`
5. Click **Enregistrer**.

---

## 5. Optional settings (all optional — the site works without them)

### A. Images and files on Cloudinary (recommended)
1. Create a free account on cloudinary.com → Console → **API Keys**.
2. Copy **Cloud name**, **API key**, **API secret**.
3. Admin → **Paramètres → Stockage des images et fichiers (Cloudinary)** → paste the 3 values → **Enregistrer** → **Tester la connexion**.
4. Now new uploads from the admin and client request files go to Cloudinary.

### B. Chrome notifications (new request alert)
1. Admin → **Paramètres → Notifications Chrome** → **Activer les notifications Chrome** → allow in Chrome.
2. Click **Envoyer un test**.
3. Keep the admin page open in Chrome (tab or installed app) to receive alerts.

### C. Discord webhook (optional)
1. Discord → Server settings → Integrations → Webhooks → New webhook → Copy URL.
2. Admin → **Paramètres → Webhook Discord** → paste → **Enregistrer** → **Tester le webhook**.

### D. Email notifications (optional, free)
1. Netlify → **Site configuration → Environment variables → Add a variable**:
   - Gmail: `GMAIL_USER` + `GMAIL_APP_PASSWORD` (Google account → Security → App passwords)
   - or Resend: `RESEND_API_KEY`
   - or Brevo: `BREVO_API_KEY`
2. Add `NOTIFY_EMAIL` = the email that receives requests (or set it in the admin).
3. Netlify → **Deploys → Trigger deploy → Deploy site** (to load the new variables).
4. Admin → **Paramètres → Envoyer un email de test**.

### E. Contact placeholders
Done in step 4 (Contenu tab).

---

## 6. Install the app on a phone (Chrome)

1. Open the site in Chrome on the phone (HTTPS is automatic on Netlify).
2. Tap the menu (⋮) → **Add to Home screen / Install app**, or tap the site's **Installer l'app** button.
3. The HP logo becomes the app icon.

---

## 7. Change content after deploy

- Everything is editable in the admin: designs, products, prices, promos, packs, calculator, texts, guides/videos, requests.
- Changes save to Netlify Blobs and show on the site right away.
- Files uploaded from the admin go to Netlify Blobs or Cloudinary.

## 8. Update the site code later

1. Edit files, then push to GitHub (`git add .`, `git commit -m "..."`, `git push`).
2. Netlify redeploys automatically in about 1 minute.

---

## 9. Custom domain (optional)

1. Netlify → **Domain management → Add a domain** → type your domain.
2. Follow the DNS instructions from Netlify (change the nameservers or add a CNAME).
3. HTTPS is added automatically (Let's Encrypt).

---

## Quick checklist

- [ ] Repo created with the content of `site/` at the root
- [ ] Netlify site imported and deployed
- [ ] `/` opens the shop, `/admin` opens the login
- [ ] Admin password changed
- [ ] Contacts replaced in Contenu
- [ ] (Optional) Cloudinary keys saved and tested
- [ ] (Optional) Discord webhook / email tested
- [ ] (Optional) Chrome notifications enabled
- [ ] Test request sent from the site appears in the admin

## Common problems

- **Admin shows "mode local / hors ligne"**: the functions are not deployed. Check that `netlify/functions/` is in the repo and Netlify deploy log shows Functions.
- **404 on `/admin`**: `netlify.toml` must be at the root of the deployed folder (with `Base directory` = `site` if the repo has a `site/` folder).
- **Images not uploaded**: check the file size (4 MB max in admin, 8 MB max per client file) and the image type (JPG, PNG, WEBP, GIF).
- **Upload error from Cloudinary**: check the 3 keys, then click **Tester la connexion**. Remove the keys to go back to Netlify Blobs.

## Secrets

- Never put API secrets in GitHub files.
- Keep the API secret in the admin (stored in Netlify Blobs) or in Netlify environment variables.
- The public site never receives the secrets.
