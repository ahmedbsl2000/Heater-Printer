// Shared helpers for HeatPrint DZ functions (Netlify Blobs + email + Discord).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";

export const DEFAULT_SETTINGS = {
  siteName: "HeatPrint DZ",
  tagline: "Atelier de personnalisation & impression",
  heroTitle: "Transformez vos idées en objets imprimés.",
  heroText:
    "T-shirts, mugs, tote bags, cadeaux personnalisés et objets publicitaires pour les entreprises. Envoyez votre demande avec votre image ou votre PDF : devis gratuit en 24h.",
  phone: "0550 00 00 00",
  whatsapp: "213550000000",
  email: "contact@heatprint-dz.com",
  address: "Alger, Algérie",
  hours: "Dim – Jeu : 09h00 – 18h00",
  notifyEmail: "",
  discordWebhook: "",
  currency: "DA",
  services: [
    { icon: "👕", title: "T-shirts & textile", text: "Impression haute qualité sur t-shirts, sweats, polos, casquettes et tenues d'équipe. Dès 1 pièce." },
    { icon: "☕", title: "Mugs & gourdes", text: "Mugs magiques, gourdes et verres personnalisés pour les cadeaux, les bureaux et les événements." },
    { icon: "🎁", title: "Cadeaux personnalisés", text: "Cadres, puzzles, tote bags, tapis de souris, porte-clés et coffrets cadeaux pour toutes les occasions." },
    { icon: "🏢", title: "Pack Entreprise", text: "Objets publicitaires, goodies, tenues de travail et signalétique pour les entreprises, écoles et associations." }
  ],
  pricing: [
    {
      name: "Essentiel",
      price: "1 900",
      suffix: "DA / pièce",
      text: "Pour un cadeau ou une petite commande.",
      features: ["1 article personnalisé", "Design fourni ou retouche simple", "Impression haute qualité", "Retrait à l'atelier ou livraison"],
      cta: "Commander",
      highlight: false
    },
    {
      name: "Pro",
      price: "7 900",
      suffix: "DA / pack 20 pièces",
      text: "Pour les boutiques, associations et événements.",
      features: ["20 articles au choix", "Création de logo simple incluse", "Une maquette validée avant impression", "Délai prioritaire 48h", "Livraison 58 wilayas"],
      cta: "Choisir le pack Pro",
      highlight: true
    },
    {
      name: "Entreprise",
      price: "Sur devis",
      suffix: "à partir de 24 900 DA",
      text: "Pour les entreprises et les grandes commandes.",
      features: ["Prix dégressifs par volume", "Goodies et tenues de marque", "Facture et contrat", "Chargé de compte dédié", "Livraisons planifiées"],
      cta: "Demander une offre",
      highlight: false
    }
  ],
  enterpriseTitle: "Une offre Entreprise, pensée pour vos volumes",
  enterpriseText:
    "Équipez vos collaborateurs, vos clients et vos événements. Nous gérons le stock, les tailles, les maquettes et les livraisons pour vous.",
  enterpriseTiers: [
    { range: "50 – 199 pièces", discount: "−15%" },
    { range: "200 – 499 pièces", discount: "−25%" },
    { range: "500 pièces et plus", discount: "−35% + chargé de compte" }
  ],
  enterpriseFeatures: ["Devis PDF sous 24h", "Échantillon avant production", "Facturation entreprise", "Paiement par virement", "Livraison sur tous vos sites"],
  footerText: "HeatPrint DZ — Impression thermique, personnalisation et objets publicitaires en Algérie.",
  adminPasswordHash: ""
};

export function db() {
  return getStore({ name: "heatprint", consistency: "strong" });
}

export async function getSettings() {
  try {
    const raw = await db().get("settings", { type: "json" });
    const merged = { ...DEFAULT_SETTINGS, ...(raw || {}) };
    // keep array defaults if raw value is not an array
    for (const k of ["services", "pricing", "enterpriseTiers", "enterpriseFeatures"]) {
      if (!Array.isArray(raw?.[k])) merged[k] = DEFAULT_SETTINGS[k];
    }
    return merged;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings) {
  await db().setJSON("settings", settings);
}

export function publicSettings(settings) {
  const { discordWebhook, notifyEmail, adminPasswordHash, ...pub } = settings;
  return pub;
}

export function hashPassword(password) {
  return crypto.createHash("sha256").update("heatprint::" + String(password)).digest("hex");
}

function authSecret(settings) {
  return settings.adminPasswordHash || process.env.ADMIN_PASSWORD || "admin123";
}

export function checkPassword(settings, password) {
  if (settings.adminPasswordHash) return hashPassword(password) === settings.adminPasswordHash;
  return String(password) === (process.env.ADMIN_PASSWORD || "admin123");
}

export function makeToken(settings) {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 12 * 3600 * 1000 })).toString("base64url");
  const sig = crypto.createHmac("sha256", authSecret(settings)).update(payload).digest("base64url");
  return payload + "." + sig;
}

export function verifyToken(settings, token) {
  try {
    const [payload, sig] = String(token || "").split(".");
    if (!payload || !sig) return false;
    const expected = crypto.createHmac("sha256", authSecret(settings)).update(payload).digest("base64url");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.exp > Date.now();
  } catch {
    return false;
  }
}

export function getToken(req) {
  const h = req.headers.get("authorization") || "";
  return h.startsWith("Bearer ") ? h.slice(7) : "";
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Send email. Works with Gmail (app password), Resend or Brevo — all free tiers.
export async function sendMail({ to, subject, html, replyTo }) {
  if (!to) return null;
  const from = process.env.EMAIL_FROM || process.env.GMAIL_USER || "onboarding@resend.dev";

  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) {
    const nodemailer = (await import("nodemailer")).default;
    const transport = nodemailer.createTransport({
      service: "gmail",
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD }
    });
    await transport.sendMail({
      from: process.env.EMAIL_FROM || process.env.GMAIL_USER,
      to,
      subject,
      html,
      replyTo: replyTo || process.env.GMAIL_USER
    });
    return "gmail";
  }

  if (process.env.RESEND_API_KEY) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, html, reply_to: replyTo })
    });
    if (!res.ok) throw new Error("Resend: " + (await res.text()));
    return "resend";
  }

  if (process.env.BREVO_API_KEY) {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": process.env.BREVO_API_KEY, "content-type": "application/json" },
      body: JSON.stringify({
        sender: { email: from, name: "HeatPrint DZ" },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        replyTo: replyTo ? { email: replyTo } : undefined
      })
    });
    if (!res.ok) throw new Error("Brevo: " + (await res.text()));
    return "brevo";
  }

  return null;
}

export async function postDiscord(webhookUrl, payload) {
  if (!webhookUrl) return false;
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload)
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function requestSummary(req) {
  const f = req.fields || {};
  return {
    reference: req.ref,
    nom: f.name || "",
    telephone: f.phone || "",
    email: f.email || "",
    entreprise: f.company || "",
    service: f.service || "",
    quantite: f.quantity || "",
    budget: f.budget || "",
    delai: f.deadline || "",
    message: f.message || "",
    fichiers: (req.files || []).map((x) => `${x.name} (${Math.round((x.size || 0) / 1024)} Ko)`).join(", ") || "Aucun"
  };
}

export function requestEmailHtml(req) {
  const rows = Object.entries(requestSummary(req))
    .map(([k, v]) => `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee;color:#666;text-transform:capitalize">${esc(k)}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;font-weight:600">${esc(v)}</td></tr>`)
    .join("");
  return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto">
    <h2 style="color:#111">Nouvelle demande de devis</h2>
    <p style="color:#555">Référence : <b>${esc(req.ref)}</b></p>
    <table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table>
    <p style="margin-top:18px;color:#888;font-size:12px">Consultez et répondez depuis l'espace admin de votre site.</p>
  </div>`;
}
