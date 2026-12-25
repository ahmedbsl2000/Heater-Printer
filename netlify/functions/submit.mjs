// POST /api/submit — receive a quote request (multipart/form-data with optional image/PDF files).
import crypto from "node:crypto";
import {
  db, getSettings, postDiscord, requestEmailHtml, requestSummary, sendMail, json, esc, cloudinaryConfig, uploadToCloudinary, trackUpload
} from "./_lib.mjs";

async function handle(req) {
  if (req.method !== "POST") return json({ ok: false, error: "Méthode non autorisée" }, 405);

  let form;
  try {
    form = await req.formData();
  } catch {
    return json({ ok: false, error: "Format de formulaire invalide" }, 400);
  }

  const get = (k) => String(form.get(k) ?? "").trim().slice(0, 2000);

  // Simple spam protection: hidden honeypot field + minimum fill time.
  if (get("website")) return json({ ok: true, ref: "OK" });
  if (get("trap")) return json({ ok: true, ref: "OK" });

  const fields = {
    type: get("type") || "Particulier",
    name: get("name"),
    phone: get("phone"),
    email: get("email"),
    company: get("company"),
    service: get("service"),
    quantity: get("quantity"),
    budget: get("budget"),
    deadline: get("deadline"),
    message: get("message")
  };

  if (fields.name.length < 2 || fields.phone.length < 6) {
    return json({ ok: false, error: "Merci d'indiquer votre nom et votre numéro de téléphone." }, 400);
  }
  if (fields.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    return json({ ok: false, error: "Adresse email invalide." }, 400);
  }

  const store = db();
  const id = crypto.randomUUID();
  const ref = "HP-" + new Date().toISOString().slice(0, 10).replace(/-/g, "") + "-" + id.slice(0, 5).toUpperCase();

  const allowed = (t) => t.startsWith("image/") || t === "application/pdf";
  const files = [];
  const incoming = form.getAll("files").filter((f) => f && typeof f === "object" && f.size > 0).slice(0, 5);
  const settings = await getSettings();
  const useCloud = Boolean(cloudinaryConfig(settings));

  for (const file of incoming) {
    if (file.size > 8 * 1024 * 1024) continue; // 8 MB per file
    if (!allowed(file.type || "")) continue;
    const name = file.name.slice(0, 120);
    if (useCloud) {
      try {
        const up = await uploadToCloudinary(settings, file, { folder: (((settings.cloudinary || {}).folder || "heatprint") + "/demandes") });
        files.push({ key: "", url: up.url, provider: "cloudinary", name, size: file.size, type: file.type || "", publicId: up.publicId });
        await trackUpload("cloudinary", up.bytes || file.size, "demande");
        continue;
      } catch (err) {
        console.error("Cloudinary upload failed, fallback to Blobs:", err.message);
      }
    }
    const key = `file/${id}/${crypto.randomUUID()}`;
    await store.set(key, await file.arrayBuffer(), {
      metadata: { name, type: file.type || "application/octet-stream", size: file.size }
    });
    files.push({ key, provider: "blobs", name, size: file.size, type: file.type || "" });
    await trackUpload("blobs", file.size, "demande");
  }

  const request = { id, ref, createdAt: new Date().toISOString(), status: "nouveau", fields, files, source: "site" };
  await store.setJSON(`req/${id}`, request);
  const summary = requestSummary(request);

  // 1) Discord webhook (optional — the site works without it).
  const webhook = settings.discordWebhook || process.env.DISCORD_WEBHOOK_URL || "";
  const discordOk = await postDiscord(webhook, {
    username: settings.siteName || "HeatPrint DZ",
    embeds: [{
      title: `Nouvelle demande • ${ref}`,
      color: 0xff6a1a,
      timestamp: request.createdAt,
      fields: Object.entries(summary).filter(([k]) => k !== "reference").map(([k, v]) => ({
        name: k.charAt(0).toUpperCase() + k.slice(1),
        value: String(v || "—").slice(0, 1000),
        inline: k !== "message" && k !== "fichiers"
      }))
    }]
  });

  // 2) Email notification (Gmail / Resend / Brevo). Optional.
  const notifyEmail = settings.notifyEmail || process.env.NOTIFY_EMAIL || "";
  let mailOk = false;
  try {
    const sent = await sendMail({
      to: notifyEmail,
      subject: `Nouvelle demande de devis • ${ref} • ${fields.name}`,
      html: requestEmailHtml(request),
      replyTo: fields.email || undefined
    });
    mailOk = Boolean(sent);
  } catch (err) {
    console.error("Email notify failed:", err.message);
  }

  // 3) Confirmation email to the client, if an email was given.
  if (fields.email) {
    try {
      await sendMail({
        to: fields.email,
        subject: `Votre demande ${ref} a bien été reçue — ${settings.siteName}`,
        html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
          <h2 style="color:#111">Merci ${esc(fields.name)} !</h2>
          <p>Nous avons bien reçu votre demande <b>${esc(ref)}</b>.</p>
          <p>Notre équipe vous répond sous 24h ouvrées avec un devis gratuit.</p>
          <p style="color:#666">${esc(settings.siteName)} — ${esc(settings.phone)}</p>
        </div>`
      });
    } catch (err) {
      console.error("Email confirmation failed:", err.message);
    }
  }

  return json({ ok: true, ref, id, discord: discordOk, email: mailOk });
}

export default async (req) => {
  try {
    return await handle(req);
  } catch (err) {
    console.error("Submit error:", err && (err.stack || err.message));
    return json({ ok: false, error: "Erreur serveur : " + String((err && err.message) || "inconnue").slice(0, 200) }, 500);
  }
};

export const config = { path: "/api/submit" };
