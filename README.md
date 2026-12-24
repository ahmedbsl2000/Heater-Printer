# HeatPrint DZ — site de devis avec admin, Discord et email

Site vitrine moderne (HTML/CSS/JS) prêt pour **GitHub + Netlify**.  
Les demandes de devis arrivent dans un **espace admin** (`/admin`), avec **upload d'images et de PDF**.  
En option : **webhook Discord** et **email gratuit** (Gmail, Resend ou Brevo).  
Sans Discord ni email, le site fonctionne normalement et les demandes restent visibles dans l'admin.

## Ce que contient le projet

| Dossier / fichier | Rôle |
| --- | --- |
| `index.html`, `css/style.css`, `js/app.js` | Site public : services, catalogue, tarifs, offre Entreprise, FAQ, formulaire de devis avec upload |
| `admin.html`, `css/admin.css`, `js/admin.js` | Espace admin : demandes, statuts, réponse email, contenu & prix, webhook Discord, mot de passe |
| `netlify/functions/` | API serverless : `submit`, `admin`, `config`, `file` |
| `assets/` | Images du site (hero, produits, atelier, exemples de designs) |
| `netlify.toml` | Configuration Netlify (publication, fonctions, redirection `/admin`) |

**Base de données : Netlify Blobs** (inclus dans le plan Netlify Free, sans inscription supplémentaire).  
Elle stocke les demandes, les fichiers envoyés par les clients et les réglages du site.

## Déploiement en 4 étapes

1. Créez un dépôt GitHub et poussez le contenu de ce dossier `site/` à la racine du dépôt.
2. Sur [app.netlify.com](https://app.netlify.com) : **Add new site → Import an existing project → GitHub** → choisissez le dépôt.
3. Laissez les réglages par défaut (pas de build, publish = `.`, functions = `netlify/functions` sont déjà dans `netlify.toml`). Cliquez sur **Deploy**.
4. Ouvrez `https://votre-site.netlify.app/admin` → mot de passe par défaut **`admin123`** → changez-le dans **Paramètres**.

C'est tout. Les demandes arrivent dans **Demandes** même sans aucune clé externe.

## Option A — Webhook Discord (gratuit)

1. Discord → votre serveur → **Paramètres du salon → Intégrations → Webhooks → Nouveau webhook**.
2. Copiez l'URL du webhook (`https://discord.com/api/webhooks/...`).
3. Sur le site : **/admin → Paramètres → Webhook Discord** → collez l'URL → **Enregistrer** → **Tester le webhook**.

Vous pouvez aussi la mettre dans les variables d'environnement Netlify : `DISCORD_WEBHOOK_URL`.

## Option B — Email gratuit (au choix)

Configurez **une seule** de ces options dans **Netlify → Site configuration → Environment variables** (puis **Redeploy**).  
Renseignez aussi l'email destinataire : `/admin → Paramètres → Email de notification` (ou variable `NOTIFY_EMAIL`).

### 1. Gmail (gratuit, envoie vers votre Gmail)

1. Activez la validation en 2 étapes sur votre compte Google.
2. Compte Google → **Sécurité → Mots de passe des applications** → créez-en un.
3. Variables :
   - `GMAIL_USER` = votre adresse Gmail
   - `GMAIL_APP_PASSWORD` = le mot de passe d'application (16 caractères)
   - `EMAIL_FROM` = `HeatPrint DZ <votre.adresse@gmail.com>`

### 2. Resend (gratuit, 3 000 emails/mois)

- `RESEND_API_KEY` = votre clé API ([resend.com](https://resend.com))
- `EMAIL_FROM` = `onboarding@resend.dev` (ou votre domaine vérifié)

### 3. Brevo (gratuit, 300 emails/jour)

- `BREVO_API_KEY` = votre clé API ([brevo.com](https://www.brevo.com))
- `EMAIL_FROM` = une adresse validée dans Brevo

Les emails envoyés : notification au gérant, confirmation au client, réponse depuis l'admin.

## Paramètres à ne pas oublier

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Mot de passe admin avant tout changement dans l'admin | `admin123` |
| `NOTIFY_EMAIL` | Email qui reçoit les nouvelles demandes | réglable dans l'admin |
| `DISCORD_WEBHOOK_URL` | Webhook Discord | réglable dans l'admin |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Envoi via Gmail | — |
| `RESEND_API_KEY` | Envoi via Resend | — |
| `BREVO_API_KEY` | Envoi via Brevo | — |
| `EMAIL_FROM` | Expéditeur affiché | Gmail ou `onboarding@resend.dev` |

## Utilisation de l'admin

- **Tableau de bord** : nombre de demandes, nouvelles demandes, état Discord/email, tests en 1 clic.
- **Demandes** : recherche, filtre par statut, détail, fichiers joints (voir/télécharger), note interne, réponse email au client, suppression.
- **Contenu & tarifs** : nom, textes, hero, coordonnées, services, offres et prix (dont Entreprise), prix dégressifs.
- **Paramètres** : webhook Discord, email de notification, mot de passe.

## Tester en local (optionnel)

```bash
npm install -g netlify-cli
cd site
npm install
netlify dev
```

Puis ouvrez `http://localhost:8888`. Sans Netlify CLI, ouvrir `index.html` directement : le site s'affiche, et le formulaire enregistre les demandes dans l'admin local du navigateur (mode démo).

## Limites gratuites

- **Netlify Free** : 100 Go de bande passante, 300 crédits/mois, 125 000 appels de fonctions/mois, 10 Go de stockage — gratuit pour toujours.
- **Netlify Blobs** : inclus dans le plan Free (demandes, fichiers, réglages).
- **Upload** : 5 fichiers max, 8 Mo par fichier, images ou PDF uniquement.
