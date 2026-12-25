# HeatPrint DZ — boutique de personnalisation avec admin, Discord et email

Site e-commerce (HTML/CSS/JS) prêt pour **GitHub + Netlify** : catalogue de designs, promos, packs, panier, calculateur de prix, offre Pro Entreprise, académie (guides + vidéos) et formulaire de commande avec upload d'images/PDF.
Les commandes arrivent dans un **espace admin** (`/admin`). En option : **webhook Discord** et **email gratuit** (Gmail, Resend ou Brevo). Sans Discord ni email, le site fonctionne et les commandes restent dans l'admin.

## Ce que contient le projet

| Dossier / fichier | Rôle |
| --- | --- |
| `DEPLOY.md` | Guide simple : GitHub → Netlify → base de données → réglages |
| `index.html`, `css/style.css`, `js/app.js` | Site public : boutique (226 designs), promos, produits & packs, calculateur, Pro Entreprise, académie, FAQ, formulaire de commande |
| `data/catalogue.js` | Catalogue par défaut (designs, promos, produits, guides, textes) |
| `admin.html`, `css/admin.css`, `js/admin.js` | Admin : demande, boutique & designs, contenu & tarifs, académie, paramètres |
| `netlify/functions/` | API serverless : `submit`, `admin`, `config`, `file` (+ `_lib.mjs`, `_catalogue.mjs`) |
| `assets/templates/` | 226 aperçus de designs (154 du dossier « التصاميم المجانية » + 72 créés : sport & clubs, Algérie & symboles, streetwear) |
| `assets/guides/` | 5 guides PDF (utilisation presse, pack IA, 100 idées, calendrier saisonnier, première vente 7 jours) |
| `assets/videos/` | 4 vidéos (montage machine, design mariage, design mugs, design trophée) |
| `assets/suppliers.jpg` | Adresses des fournisseurs (City Sign, Groupe Damou, NacPro) |
| `netlify.toml` | Configuration Netlify (publication, fonctions, redirection `/admin`) |

**Base de données : Netlify Blobs** (inclus dans Netlify Free). Elle stocke les demandes, les fichiers des clients, les images téléversées et tous les réglages du site.

## Déploiement en 4 étapes

1. Créez un dépôt GitHub et poussez le contenu de ce dossier `site/` à la racine du dépôt.
2. Sur [app.netlify.com](https://app.netlify.com) : **Add new site → Import an existing project → GitHub** → choisissez le dépôt.
3. Laissez les réglages par défaut (publish = `.`, functions = `netlify/functions` sont dans `netlify.toml`). Cliquez sur **Deploy**.
4. Ouvrez `https://votre-site.netlify.app/admin` → mot de passe par défaut **`admin123`** → changez-le dans **Paramètres**.

> Les vidéos pèsent environ 132 Mo au total (chaque fichier < 100 Mo, la limite GitHub). Elles sont servies par Netlify et comptent dans la bande passante gratuite (100 Go/mois).

## Option A — Webhook Discord (gratuit)

1. Discord → **Paramètres du salon → Intégrations → Webhooks → Nouveau webhook**.
2. Copiez l'URL (`https://discord.com/api/webhooks/...`).
3. Site : **/admin → Paramètres → Webhook Discord** → collez → **Enregistrer** → **Tester le webhook** (ou variable `DISCORD_WEBHOOK_URL`).

## Option B — Email gratuit (au choix)

Configurez **une seule** option dans **Netlify → Site configuration → Environment variables** (puis **Redeploy**).
Renseignez l'email destinataire dans `/admin → Paramètres → Email de notification` (ou `NOTIFY_EMAIL`).

- **Gmail** : `GMAIL_USER`, `GMAIL_APP_PASSWORD` (mot de passe d'application Google), `EMAIL_FROM`.
- **Resend** (3 000 emails/mois) : `RESEND_API_KEY`, `EMAIL_FROM=onboarding@resend.dev`.
- **Brevo** (300 emails/jour) : `BREVO_API_KEY`, `EMAIL_FROM` (adresse validée dans Brevo).

Emails envoyés : notification au gérant, confirmation au client, réponse depuis l'admin.

## Variables utiles

| Variable | Rôle | Défaut |
| --- | --- | --- |
| `ADMIN_PASSWORD` | Mot de passe admin avant tout changement dans l'admin | `admin123` |
| `NOTIFY_EMAIL` | Email qui reçoit les commandes | réglable dans l'admin |
| `DISCORD_WEBHOOK_URL` | Webhook Discord | réglable dans l'admin |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | Envoi via Gmail | — |
| `RESEND_API_KEY` / `BREVO_API_KEY` | Envoi via Resend / Brevo | — |
| `EMAIL_FROM` | Expéditeur affiché | Gmail ou `onboarding@resend.dev` |

## Utilisation de l'admin

- **Tableau de bord** : nombre de commandes, nouvelles, état Discord/email, tests en 1 clic, guide rapide du gérant.
- **Demandes** : recherche, filtre par statut, détail de la commande (panier, budget), fichiers joints, note interne, réponse email, suppression.
- **Boutique & designs** : ajouter / modifier / supprimer les designs, promos, produits, et régler le calculateur (express, design, livraison, remises par quantité).
  - **Image d'un design** : collez une URL publique (Cloudinary, etc.) ou cliquez sur **Téléverser** (JPG/PNG/WEBP, 4 Mo max, stockée dans Netlify Blobs).
- **Contenu & tarifs** : nom, textes, coordonnées, services, packs & prix, offre Pro Entreprise, points forts Pro.
- **Académie** : texte « Le business expliqué », raisons, étapes, guides, vidéos et liens affichés sur le site.
- **Paramètres** : webhook Discord, email de notification, mot de passe.

## Prix par défaut (modifiables dans l'admin)

- Produits : t-shirt 1 900 DA, mug 1 500 DA, tote bag 1 400 DA, casquette 1 700 DA, sweat 3 500 DA, plaque/cadre 2 500 DA, gourde 2 200 DA.
- Packs : Essentiel 1 900 DA / pièce, Pro 7 900 DA / 20 pièces, Entreprise dès 24 900 DA.
- Remises volume : −15 % dès 50 pièces, −25 % dès 200, −35 % dès 500.
- Options : création de design 1 500 DA (offerte dès 20 pièces), express 48h +20 %, livraison 600 DA (offerte dès 7 900 DA).

## Tester en local (optionnel)

```bash
npm install -g netlify-cli
cd site
npm install
netlify dev
```

Puis ouvrez `http://localhost:8888`. Sans Netlify CLI, ouvrez `index.html` : le site s'affiche avec le catalogue local ; le formulaire et l'admin (mot de passe `admin123`) fonctionnent en mode local (données dans le navigateur). Le mode local ne publie pas les modifications : il faut Netlify pour la base de données, les uploads, Discord et les emails.

## Limites gratuites

- **Netlify Free** : 100 Go de bande passante, 300 crédits/mois, 125 000 appels de fonctions/mois, 10 Go de stockage — gratuit pour toujours.
- **Netlify Blobs** : inclus (commandes, fichiers, images, réglages).
- **Upload client** : 5 fichiers max, 8 Mo par fichier, images ou PDF uniquement.
- **Upload admin** : 1 image JPG/PNG/WEBP/GIF, 4 Mo max.
