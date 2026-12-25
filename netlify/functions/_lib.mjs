// Shared helpers for HeatPrint DZ functions (Netlify Blobs + email + Discord).
import { getStore } from "@netlify/blobs";
import crypto from "node:crypto";
import { CATALOGUE } from "./_catalogue.mjs";

export const DEFAULT_SETTINGS = { ...CATALOGUE, adminPasswordHash: "", cloudinary: { cloudName: "", apiKey: "", apiSecret: "", folder: "heatprint" } };

export const ARRAY_KEYS = ["services", "pricing", "templates", "promos", "products", "resources", "enterpriseTiers", "enterpriseFeatures", "proFeatures"];
export const OBJECT_KEYS = ["calc", "business", "cloudinary"];

export function db() {
  return getStore({ name: "heatprint", consistency: "strong" });
}

export async function getSettings() {
  // Une erreur de base de données doit remonter (erreur claire dans l'admin),
  // pas retomber sur les réglages par défaut (mot de passe par défaut).
  let raw = {};
  try {
    raw = (await db().get("settings", { type: "json" })) || {};
  } catch (err) {
    console.error("Blobs getSettings failed:", err && err.message);
    throw new Error("Base de données indisponible (Netlify Blobs). Réessayez dans quelques secondes.");
  }
  const merged = { ...DEFAULT_SETTINGS, ...raw };
  for (const k of ARRAY_KEYS) if (!Array.isArray(raw[k]) || !raw[k].length) merged[k] = DEFAULT_SETTINGS[k];
  for (const k of OBJECT_KEYS) {
    merged[k] = raw[k] && typeof raw[k] === "object" ? { ...DEFAULT_SETTINGS[k], ...raw[k] } : DEFAULT_SETTINGS[k];
  }
  return merged;
}

export async function saveSettings(settings) {
  try {
    await db().setJSON("settings", settings);
  } catch (err) {
    console.error("Blobs saveSettings failed:", err && err.message);
    throw new Error("Enregistrement impossible : base de données indisponible (Netlify Blobs). Réessayez.");
  }
}

// Suivi (tracking) des médias envoyés : Cloudinary et Netlify Blobs.
// Un enregistrement séparé des réglages : rien ne se perd si on change de stockage.
const TRACK_KEY = "storage-track";
const EMPTY_TRACK = () => ({
  cloudinary: { count: 0, bytes: 0, lastAt: "" },
  blobs: { count: 0, bytes: 0, lastAt: "" },
  last: null
});

function normalizeTrack(raw) {
  const t = EMPTY_TRACK();
  if (!raw || typeof raw !== "object") return t;
  for (const p of ["cloudinary", "blobs"]) {
    const s = raw[p] || {};
    t[p] = { count: Math.max(0, Number(s.count) || 0), bytes: Math.max(0, Number(s.bytes) || 0), lastAt: String(s.lastAt || "") };
  }
  const l = raw.last;
  if (l && typeof l === "object") {
    t.last = {
      provider: l.provider === "cloudinary" ? "cloudinary" : "blobs",
      kind: String(l.kind || "media").slice(0, 30),
      bytes: Math.max(0, Math.round(Number(l.bytes) || 0)),
      at: String(l.at || "")
    };
  }
  return t;
}

export async function getStorageStats() {
  try {
    return normalizeTrack(await db().get(TRACK_KEY, { type: "json" }));
  } catch (err) {
    console.error("Blobs getStorageStats failed:", err && err.message);
    return EMPTY_TRACK();
  }
}

// Compteur « au mieux » : un échec de suivi ne bloque jamais un envoi.
export async function trackUpload(provider, bytes, kind = "media") {
  const p = provider === "cloudinary" ? "cloudinary" : "blobs";
  const size = Math.max(0, Math.round(Number(bytes) || 0));
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const store = db();
      // Lecture stricte : si la lecture échoue, on réessaie au lieu d'écrire des compteurs à zéro.
      const t = normalizeTrack(await store.get(TRACK_KEY, { type: "json" }));
      t[p].count += 1;
      t[p].bytes += size;
      t[p].lastAt = now;
      t.last = { provider: p, kind: String(kind || "media").slice(0, 30), bytes: size, at: now };
      await store.setJSON(TRACK_KEY, t);
      return t;
    } catch (err) {
      console.error("Blobs trackUpload failed:", err && err.message);
      if (attempt < 2) await new Promise((r) => setTimeout(r, 250));
    }
  }
  return null;
}

export function publicSettings(settings) {
  const { discordWebhook, notifyEmail, adminPasswordHash, cloudinary, ...pub } = settings;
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

// Stockage des médias : Cloudinary (si les clés sont dans l'admin ou dans les variables Netlify), sinon Netlify Blobs.
export function cloudinaryConfig(settings) {
  const c = (settings && settings.cloudinary) || {};
  const cloudName = String(c.cloudName || process.env.CLOUDINARY_CLOUD_NAME || "").trim();
  const apiKey = String(c.apiKey || process.env.CLOUDINARY_API_KEY || "").trim();
  const apiSecret = String(c.apiSecret || process.env.CLOUDINARY_API_SECRET || "").trim();
  if (!cloudName || !apiKey || !apiSecret) return null;
  return { cloudName, apiKey, apiSecret, folder: String(c.folder || "heatprint").trim() || "heatprint" };
}

export async function uploadToCloudinary(settings, file, opts = {}) {
  const cfg = cloudinaryConfig(settings);
  if (!cfg) return null;
  const buf = await file.arrayBuffer();
  const type = String(file.type || "application/octet-stream");
  const resourceType = opts.resourceType || (type.startsWith("image/") ? "image" : "raw");
  const name = String(file.name || "fichier").replace(/[^\w.\-]+/g, "_").slice(-80) || "fichier";
  const fd = new FormData();
  fd.append("file", new Blob([buf], { type }), name);
  fd.append("folder", opts.folder || cfg.folder);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cfg.cloudName)}/${resourceType}/upload`, {
    method: "POST",
    headers: { authorization: "Basic " + Buffer.from(cfg.apiKey + ":" + cfg.apiSecret).toString("base64") },
    body: fd
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) throw new Error("Cloudinary : " + ((data.error && data.error.message) || "erreur " + res.status));
  return { url: data.secure_url, publicId: data.public_id || "", resourceType: data.resource_type || resourceType, bytes: data.bytes || file.size || 0 };
}

export function requestEmailHtml(req) {
  const rows = Object.entries(requestSummary(req))
    .map(([k, v]) => `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee;color:#666;text-transform:capitalize">${esc(k)}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;font-weight:600;white-space:pre-wrap">${esc(v)}</td></tr>`)
    .join("");
  return `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto">
    <h2 style="color:#111">Nouvelle demande / commande</h2>
    <p style="color:#555">Référence : <b>${esc(req.ref)}</b></p>
    <table style="border-collapse:collapse;width:100%;font-size:14px">${rows}</table>
    <p style="margin-top:18px;color:#888;font-size:12px">Consultez et répondez depuis l'espace admin de votre site.</p>
  </div>`;
}
