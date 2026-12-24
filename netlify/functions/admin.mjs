// /api/admin — admin API: login, list requests, update, delete, settings, password, reply, tests.
import {
  db, getSettings, saveSettings, checkPassword, makeToken, verifyToken, getToken,
  hashPassword, sendMail, postDiscord, json, esc, requestSummary
} from "./_lib.mjs";

const ALLOWED_KEYS = [
  "siteName", "tagline", "heroTitle", "heroText", "phone", "whatsapp", "email", "address", "hours",
  "notifyEmail", "discordWebhook", "currency", "services", "pricing", "enterpriseTitle", "enterpriseText",
  "enterpriseTiers", "enterpriseFeatures", "footerText"
];

async function listRequests() {
  const store = db();
  const { blobs } = await store.list({ prefix: "req/" });
  const items = await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })));
  return items.filter(Boolean).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export default async (req) => {
  const url = new URL(req.url);
  const action = url.searchParams.get("action") || "";
  const settings = await getSettings();
  const body = req.method === "GET" ? {} : await req.json().catch(() => ({}));

  if (action === "login") {
    if (req.method !== "POST") return json({ ok: false, error: "POST requis" }, 405);
    if (!checkPassword(settings, body.password || "")) return json({ ok: false, error: "Mot de passe incorrect." }, 401);
    return json({ ok: true, token: makeToken(settings) });
  }

  const token = getToken(req);
  if (!verifyToken(settings, token)) return json({ ok: false, error: "Session expirée. Reconnectez-vous." }, 401);

  if (action === "list") {
    return json({ ok: true, requests: await listRequests(), settings });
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
      for (const f of item.files || []) await store.delete(f.key).catch(() => {});
      await store.delete(`req/${item.id}`);
    }
    return json({ ok: true });
  }

  if (action === "settings" && req.method === "POST") {
    const incoming = body.settings || {};
    const next = { ...settings };
    for (const k of ALLOWED_KEYS) if (k in incoming) next[k] = incoming[k];
    // sanitize strings and arrays
    for (const k of ["siteName", "tagline", "heroTitle", "heroText", "phone", "whatsapp", "email", "address", "hours", "notifyEmail", "discordWebhook", "currency", "enterpriseTitle", "enterpriseText", "footerText"]) {
      if (typeof next[k] === "string") next[k] = next[k].trim().slice(0, 4000);
    }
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

  if (action === "summary") {
    const reqs = await listRequests();
    return json({ ok: true, summary: reqs.map(requestSummary) });
  }

  return json({ ok: false, error: "Action inconnue" }, 404);
};

export const config = { path: "/api/admin" };
