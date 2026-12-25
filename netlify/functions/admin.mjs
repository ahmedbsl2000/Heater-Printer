// /api/admin — admin API: login, list requests, update, delete, settings, upload, password, reply, tests.
import crypto from "node:crypto";
import {
  db, getSettings, saveSettings, checkPassword, makeToken, verifyToken, getToken,
  hashPassword, sendMail, postDiscord, json, esc, requestSummary, cloudinaryConfig, uploadToCloudinary,
  getStorageStats, trackUpload
} from "./_lib.mjs";

const ALLOWED_KEYS = [
  "siteName", "tagline", "heroTitle", "heroText", "phone", "whatsapp", "email", "phones", "whatsapps", "emails", "address", "hours",
  "notifyEmail", "discordWebhook", "currency", "services", "pricing", "templates", "promos", "products",
  "calc", "enterpriseTitle", "enterpriseText", "enterpriseTiers", "enterpriseFeatures", "proFeatures",
  "business", "resources", "footerText", "cloudinary"
];

const str = (v, max = 400) => String(v ?? "").trim().slice(0, max);
const clamp = (v, min, max, def = 0) => { const n = Number(v); return isFinite(n) ? Math.min(max, Math.max(min, n)) : def; };
const strArr = (v, maxItems = 30, max = 300) => (Array.isArray(v) ? v.map((x) => str(x, max)).filter(Boolean).slice(0, maxItems) : []);

function safeId(v, prefix, i) {
  const id = str(v, 40).replace(/[^a-zA-Z0-9_-]/g, "");
  return id || `${prefix}-${Date.now()}-${i}`;
}

// Images: URL http(s), chemin local (/assets/...), ou image en base64 (limitée).
function safeImg(v) {
  const s = String(v ?? "").trim();
  if (!s || s.length > 400000) return "";
  if (/^https?:\/\//i.test(s) || s.startsWith("/")) return s.slice(0, 600);
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(s)) return s;
  return "";
}
function safeUrl(v) {
  const s = String(v ?? "").trim();
  if (!s || s.length > 600) return "";
  if (/^https?:\/\//i.test(s) || s.startsWith("/")) return s;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(s) && s.length < 400000) return s;
  return "";
}

function sanitize(next) {
  for (const k of ["siteName", "tagline", "heroTitle", "heroText", "phone", "whatsapp", "email", "address", "hours", "notifyEmail", "discordWebhook", "currency", "enterpriseTitle", "enterpriseText", "footerText"]) {
    if (typeof next[k] === "string") next[k] = next[k].trim().slice(0, 4000);
  }
  if (Array.isArray(next.phones)) next.phones = strArr(next.phones, 15, 60);
  if (Array.isArray(next.whatsapps)) next.whatsapps = strArr(next.whatsapps, 15, 40).map((v) => v.replace(/\D/g, "")).filter(Boolean);
  if (Array.isArray(next.emails)) next.emails = strArr(next.emails, 15, 200).filter((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v));
  if (Array.isArray(next.services)) {
    next.services = next.services.slice(0, 30).map((s) => ({ icon: str(s.icon, 8), title: str(s.title, 100), text: str(s.text, 600) })).filter((s) => s.title);
  }
  if (Array.isArray(next.pricing)) {
    next.pricing = next.pricing.slice(0, 20).map((p) => ({
      name: str(p.name, 60), price: str(p.price, 30), suffix: str(p.suffix, 60), text: str(p.text, 300),
      features: strArr(p.features, 12, 160), cta: str(p.cta, 50), highlight: Boolean(p.highlight)
    })).filter((p) => p.name);
  }
  if (Array.isArray(next.templates)) {
    next.templates = next.templates.slice(0, 600).map((t, i) => ({
      id: safeId(t.id, "t", i), title: str(t.title, 120), category: str(t.category, 50) || "Autres",
      img: safeImg(t.img), price: str(t.price, 20) || "1900", tag: str(t.tag, 30)
    })).filter((t) => t.title && t.img);
  }
  if (Array.isArray(next.promos)) {
    next.promos = next.promos.slice(0, 30).map((p, i) => ({
      id: safeId(p.id, "p", i), badge: str(p.badge, 30), title: str(p.title, 120), text: str(p.text, 400),
      price: str(p.price, 20), oldPrice: str(p.oldPrice, 20), tag: str(p.tag, 30), includes: strArr(p.includes, 10, 140)
    })).filter((p) => p.title);
  }
  if (Array.isArray(next.products)) {
    next.products = next.products.slice(0, 60).map((p, i) => ({
      id: safeId(p.id, "pr", i), icon: str(p.icon, 8), name: str(p.name, 90), price: clamp(p.price, 0, 10000000, 0), unit: str(p.unit, 20) || "pièce", img: safeImg(p.img)
    })).filter((p) => p.name);
  }
  if (next.calc && typeof next.calc === "object") {
    const c = next.calc;
    next.calc = {
      expressPct: clamp(c.expressPct, 0, 200, 20), designFee: clamp(c.designFee, 0, 1000000, 1500),
      designFreeFrom: Math.round(clamp(c.designFreeFrom, 0, 100000, 20)), deliveryFee: clamp(c.deliveryFee, 0, 100000, 600),
      freeDeliveryFrom: clamp(c.freeDeliveryFrom, 0, 10000000, 7900),
      tiers: (Array.isArray(c.tiers) ? c.tiers : []).slice(0, 10).map((t) => ({ min: Math.round(clamp(t.min, 0, 1000000, 0)), discount: clamp(t.discount, 0, 95, 0) })).filter((t) => t.min > 0).sort((a, b) => a.min - b.min)
    };
  }
  if (next.cloudinary && typeof next.cloudinary === "object") {
    const c = next.cloudinary;
    next.cloudinary = {
      cloudName: str(c.cloudName, 100).replace(/[^a-zA-Z0-9_-]/g, ""),
      apiKey: str(c.apiKey, 100),
      apiSecret: str(c.apiSecret, 200),
      folder: (str(c.folder, 80).replace(/[^\w\-/]/g, "") || "heatprint")
    };
  }
  if (Array.isArray(next.enterpriseTiers)) {
    next.enterpriseTiers = next.enterpriseTiers.slice(0, 10).map((t) => ({ range: str(t.range, 80), discount: str(t.discount, 60) })).filter((t) => t.range);
  }
  if (Array.isArray(next.enterpriseFeatures)) next.enterpriseFeatures = strArr(next.enterpriseFeatures, 15, 200);
  if (Array.isArray(next.proFeatures)) {
    next.proFeatures = next.proFeatures.slice(0, 12).map((f) => ({ icon: str(f.icon, 8), title: str(f.title, 80), text: str(f.text, 300) })).filter((f) => f.title);
  }
  if (next.business && typeof next.business === "object") {
    next.business = {
      title: str(next.business.title, 200), text: str(next.business.text, 2000),
      facts: strArr(next.business.facts, 12, 300),
      steps: (Array.isArray(next.business.steps) ? next.business.steps : []).slice(0, 12).map((s) => ({ title: str(s.title, 100), text: str(s.text, 600) })).filter((s) => s.title)
    };
  }
  if (Array.isArray(next.resources)) {
    next.resources = next.resources.slice(0, 80).map((r, i) => ({
      id: safeId(r.id, "r", i), type: ["guide", "video", "link"].includes(r.type) ? r.type : "guide", icon: str(r.icon, 8),
      tag: str(r.tag, 50), title: str(r.title, 140), text: str(r.text, 500), url: safeUrl(r.url), meta: str(r.meta, 40)
    })).filter((r) => r.title && r.url);
  }
  return next;
}

async function listRequests() {
  const store = db();
  const { blobs } = await store.list({ prefix: "req/" });
  const items = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  return items.filter(Boolean).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

async function handle(req) {
  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "";

  // Upload d'image (multipart) : nécessite le jeton, donc traité comme un JSON après authentification.
  if (action === "upload" && req.method === "POST") {
    const settings = await getSettings();
    if (!verifyToken(settings, getToken(req))) return json({ ok: false, error: "Session expirée. Reconnectez-vous." }, 401);
    let form;
    try { form = await req.formData(); } catch { return json({ ok: false, error: "Format de formulaire invalide." }, 400); }
    const file = form.get("file");
    if (!file || typeof file !== "object" || !file.size) return json({ ok: false, error: "Aucun fichier." }, 400);
    const okTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!okTypes.includes(file.type)) return json({ ok: false, error: "Image JPG, PNG, WEBP ou GIF uniquement." }, 400);
    if (file.size > 4 * 1024 * 1024) return json({ ok: false, error: "Image trop lourde (4 Mo max)." }, 400);
    let cloudError = "";
    if (cloudinaryConfig(settings)) {
      try {
        const up = await uploadToCloudinary(settings, file, { folder: (((settings.cloudinary || {}).folder || "heatprint") + "/admin") });
        await trackUpload("cloudinary", up.bytes || file.size, "admin");
        return json({ ok: true, url: up.url, provider: "cloudinary", publicId: up.publicId });
      } catch (err) {
        // Cloudinary en panne ou clés invalides : on enregistre quand même dans Netlify Blobs.
        console.error("Cloudinary upload failed, fallback to Blobs:", err.message);
        cloudError = err.message;
      }
    }
    const key = `file/media/${crypto.randomUUID()}`;
    await db().set(key, await file.arrayBuffer(), { metadata: { name: String(file.name || "image").slice(0, 120), type: file.type, size: file.size } });
    await trackUpload("blobs", file.size, "admin");
    return json({ ok: true, url: "/api/file?k=" + encodeURIComponent(key), provider: "blobs", fallback: Boolean(cloudError), warning: cloudError || undefined });
  }

  const body = req.method === "GET" ? {} : await req.json().catch(() => ({}));
  const settings = await getSettings();

  if (action === "login") {
    if (req.method !== "POST") return json({ ok: false, error: "POST requis" }, 405);
    if (!checkPassword(settings, body.password || "")) return json({ ok: false, error: "Mot de passe incorrect." }, 401);
    return json({ ok: true, token: makeToken(settings) });
  }

  const token = getToken(req);
  if (!verifyToken(settings, token)) return json({ ok: false, error: "Session expirée. Reconnectez-vous." }, 401);

  if (action === "list") {
    return json({ ok: true, requests: await listRequests(), settings, storage: await getStorageStats() });
  }

  if (action === "update" && req.method === "POST") {
    const store = db();
    const item = await store.get(`req/${body.id}`, { type: "json" });
    if (!item) return json({ ok: false, error: "Demande introuvable" }, 404);
    if (body.status) item.status = String(body.status).slice(0, 30);
    if (typeof body.note === "string") item.note = body.note.slice(0, 2000);
    item.updatedAt = new Date().toISOString();
    await store.setJSON(`req/${item.id}`, item);
    return json({ ok: true, request: item });
  }

  if (action === "delete" && req.method === "POST") {
    const store = db();
    const item = await store.get(`req/${body.id}`, { type: "json" });
    if (item) {
      for (const f of item.files || []) if (f.key) await store.delete(f.key).catch(() => {});
      await store.delete(`req/${item.id}`);
    }
    return json({ ok: true });
  }

  if (action === "settings" && req.method === "POST") {
    const incoming = body.settings || {};
    const next = { ...settings };
    for (const k of ALLOWED_KEYS) if (k in incoming) next[k] = incoming[k];
    sanitize(next);
    if (typeof next.discordWebhook === "string" && next.discordWebhook && !/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(next.discordWebhook)) {
      return json({ ok: false, error: "Le webhook Discord doit commencer par https://discord.com/api/webhooks/..." }, 400);
    }
    await saveSettings(next);
    return json({ ok: true, settings: next });
  }

  if (action === "password" && req.method === "POST") {
    if (!checkPassword(settings, body.current || "")) return json({ ok: false, error: "Mot de passe actuel incorrect." }, 401);
    if (String(body.next || "").length < 6) return json({ ok: false, error: "Le nouveau mot de passe doit contenir au moins 6 caractères." }, 400);
    settings.adminPasswordHash = hashPassword(body.next);
    await saveSettings(settings);
    return json({ ok: true, token: makeToken(settings) });
  }

  if (action === "reply" && req.method === "POST") {
    const store = db();
    const item = await store.get(`req/${body.id}`, { type: "json" });
    if (!item) return json({ ok: false, error: "Demande introuvable" }, 404);
    if (!item.fields?.email) return json({ ok: false, error: "Ce client n'a pas laissé d'adresse email." }, 400);
    if (!String(body.message || "").trim()) return json({ ok: false, error: "Message vide." }, 400);
    try {
      const sent = await sendMail({
        to: item.fields.email,
        subject: String(body.subject || `Votre demande ${item.ref} — ${settings.siteName}`).slice(0, 200),
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;white-space:pre-wrap">${esc(body.message)}</div>`,
        replyTo: settings.notifyEmail || process.env.GMAIL_USER || undefined
      });
      if (!sent) return json({ ok: false, error: "Aucun service email configuré (Gmail, Resend ou Brevo)." }, 400);
    } catch (err) {
      return json({ ok: false, error: "Échec d'envoi : " + err.message }, 500);
    }
    item.repliedAt = new Date().toISOString();
    item.status = "repondu";
    await store.setJSON(`req/${item.id}`, item);
    return json({ ok: true });
  }

  if (action === "test-discord" && req.method === "POST") {
    const webhook = settings.discordWebhook || process.env.DISCORD_WEBHOOK_URL;
    if (!webhook) return json({ ok: false, error: "Aucun webhook Discord enregistré." }, 400);
    const ok = await postDiscord(webhook, {
      username: settings.siteName || "HeatPrint DZ",
      embeds: [{ title: "Test du webhook", description: "Votre webhook Discord fonctionne. Les nouvelles demandes arriveront ici.", color: 0x22c55e }]
    });
    return json({ ok, error: ok ? undefined : "Discord a refusé le message. Vérifiez l'URL du webhook." });
  }

  if (action === "test-email" && req.method === "POST") {
    const to = settings.notifyEmail || process.env.NOTIFY_EMAIL || "";
    if (!to) return json({ ok: false, error: "Renseignez l'email de notification." }, 400);
    try {
      const provider = await sendMail({
        to,
        subject: "Test email — " + (settings.siteName || "HeatPrint DZ"),
        html: "<p>Votre configuration email fonctionne. Les nouvelles demandes arriveront ici.</p>"
      });
      if (!provider) return json({ ok: false, error: "Aucune clé email configurée (GMAIL_USER + GMAIL_APP_PASSWORD, RESEND_API_KEY ou BREVO_API_KEY)." }, 400);
      return json({ ok: true, provider });
    } catch (err) {
      return json({ ok: false, error: "Échec : " + err.message }, 500);
    }
  }

  if (action === "test-cloudinary" && req.method === "POST") {
    if (!cloudinaryConfig(settings)) return json({ ok: false, error: "Renseignez le cloud name, l'API key et l'API secret." }, 400);
    try {
      const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
      const testFile = { name: "test.png", type: "image/png", size: png.length, arrayBuffer: async () => png };
      const up = await uploadToCloudinary(settings, testFile, { folder: (((settings.cloudinary || {}).folder || "heatprint") + "/test") });
      await trackUpload("cloudinary", up.bytes || png.length, "test");
      return json({ ok: true, url: up.url, storage: await getStorageStats() });
    } catch (err) {
      return json({ ok: false, error: err.message }, 502);
    }
  }

  if (action === "summary") {
    const reqs = await listRequests();
    return json({ ok: true, summary: reqs.map(requestSummary) });
  }

  return json({ ok: false, error: "Action inconnue" }, 404);
}

export default async (req) => {
  try {
    return await handle(req);
  } catch (err) {
    console.error("Admin API error:", err && (err.stack || err.message));
    return json({ ok: false, error: "Erreur serveur : " + String((err && err.message) || "inconnue").slice(0, 200) }, 500);
  }
};

export const config = { path: "/api/admin" };
