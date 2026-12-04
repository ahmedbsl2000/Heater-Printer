import nodemailer from "nodemailer";
import type { StoreSettings, Order, OrderItem, ContactMessage } from "./types";
import { formatDA } from "./utils";

export async function sendOrderEmail(settings: StoreSettings, order: Order, items: OrderItem[]) {
  const to = settings.admin_notification_email || settings.owner_email || "ahmedbousahla@gmail.com";
  const from = settings.smtp_from_email || settings.smtp_user || to;
  const transporter = nodemailer.createTransport({
    host: settings.smtp_host || "smtp.gmail.com",
    port: Number(settings.smtp_port) || 587,
    secure: Boolean(settings.smtp_secure),
    auth: settings.smtp_user ? { user: settings.smtp_user, pass: settings.smtp_pass } : undefined,
  } as any);

  const itemsHtml = items.map(it => `
    <tr>
      <td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(it.product_name_ar)} (${escapeHtml(it.product_name_fr)})</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${it.quantity}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(it.color || "-")} / ${escapeHtml(it.size || "-")}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${escapeHtml(it.custom_text || "-")}</td>
      <td style="padding:8px;border-bottom:1px solid #eee;">${formatDA(it.line_total, "fr")}</td>
    </tr>`).join("");

  const logoBlock = items.find(i => i.logo_url)?.logo_url;
  const html = `
  <div style="font-family:Arial,sans-serif;max-width:680px;margin:0 auto;color:#0f172a">
    <div style="background:#16a34a;color:white;padding:20px 24px;border-radius:12px 12px 0 0">
      <h2 style="margin:0">🧾 Nouvelle commande / طلب جديد</h2>
      <p style="margin:6px 0 0;opacity:.95">Code: <strong>${escapeHtml(order.order_code)}</strong></p>
    </div>
    <div style="border:1px solid #e5e7eb;border-top:none;padding:20px 24px;border-radius:0 0 12px 12px">
      <h3 style="margin-top:0">Client</h3>
      <p style="margin:4px 0"><strong>Nom:</strong> ${escapeHtml(order.customer_name)}</p>
      <p style="margin:4px 0"><strong>Téléphone:</strong> ${escapeHtml(order.phone)}</p>
      <p style="margin:4px 0"><strong>Email:</strong> ${escapeHtml(order.email || "-")}</p>
      <p style="margin:4px 0"><strong>Wilaya:</strong> ${escapeHtml(order.wilaya_name)} (${escapeHtml(order.wilaya_code)})</p>
      <p style="margin:4px 0"><strong>Commune:</strong> ${escapeHtml(order.commune)}</p>
      <p style="margin:4px 0"><strong>Livraison:</strong> ${order.delivery_type === "home" ? "Domicile / للمنزل" : "Stop Desk / مكتب"}</p>
      <p style="margin:4px 0"><strong>Adresse:</strong> ${escapeHtml(order.address || "-")}</p>
      <p style="margin:4px 0"><strong>Notes:</strong> ${escapeHtml(order.notes || "-")}</p>
      <h3>Articles</h3>
      <table style="width:100%;border-collapse:collapse;font-size:14px">
        <thead><tr style="background:#f8fafc">
          <th style="padding:8px;text-align:left;border-bottom:2px solid #e5e7eb">Produit</th>
          <th style="padding:8px;text-align:left;border-bottom:2px solid #e5e7eb">Qté</th>
          <th style="padding:8px;text-align:left;border-bottom:2px solid #e5e7eb">Couleur/Taille</th>
          <th style="padding:8px;text-align:left;border-bottom:2px solid #e5e7eb">Texte</th>
          <th style="padding:8px;text-align:left;border-bottom:2px solid #e5e7eb">Total</th>
        </tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <div style="margin-top:16px;padding:14px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px">
        <p style="margin:4px 0">Sous-total: <strong>${formatDA(order.subtotal, "fr")}</strong></p>
        <p style="margin:4px 0">Remise: <strong>- ${formatDA(order.discount, "fr")}</strong></p>
        <p style="margin:4px 0">Livraison: <strong>${formatDA(order.delivery_fee, "fr")}</strong></p>
        <p style="margin:8px 0 0;font-size:18px;color:#166534"><strong>TOTAL COD: ${formatDA(order.total, "fr")}</strong></p>
      </div>
      ${logoBlock ? `<div style="margin-top:16px"><p><strong>Logo client:</strong></p><img src="${logoBlock}" alt="Logo client" style="max-width:220px;max-height:220px;border:1px solid #e5e7eb;border-radius:8px;padding:6px;background:white"/></div>` : ""}
      <p style="margin-top:18px;color:#64748b;font-size:12px">SBA Print Studio — Sidi Bel Abbès — 0674473811</p>
    </div>
  </div>`;

  await transporter.sendMail({
    from: `"SBA Print Studio" <${from}>`,
    to,
    subject: `🧾 Nouvelle commande ${order.order_code} - ${order.customer_name} (${formatDA(order.total, "fr")})`,
    html,
  });
}

export async function sendContactEmail(settings: StoreSettings, msg: ContactMessage) {
  const to = settings.admin_notification_email || settings.owner_email || "ahmedbousahla@gmail.com";
  const from = settings.smtp_from_email || settings.smtp_user || to;
  const transporter = nodemailer.createTransport({
    host: settings.smtp_host || "smtp.gmail.com",
    port: Number(settings.smtp_port) || 587,
    secure: Boolean(settings.smtp_secure),
    auth: settings.smtp_user ? { user: settings.smtp_user, pass: settings.smtp_pass } : undefined,
  } as any);

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f172a">
    <div style="background:#0f172a;color:white;padding:18px 24px;border-radius:12px 12px 0 0">
      <h2 style="margin:0">📩 Nouveau message / رسالة جديدة</h2>
    </div>
    <div style="border:1px solid #e5e7eb;border-top:none;padding:20px 24px;border-radius:0 0 12px 12px">
      <p><strong>Nom:</strong> ${escapeHtml(msg.name)}</p>
      <p><strong>Téléphone:</strong> ${escapeHtml(msg.phone)}</p>
      <p><strong>Email:</strong> ${escapeHtml(msg.email || "-")}</p>
      <p><strong>Sujet:</strong> ${escapeHtml(msg.subject || "-")}</p>
      <p><strong>Message:</strong></p>
      <div style="padding:12px;background:#f8fafc;border-radius:8px;white-space:pre-wrap">${escapeHtml(msg.message)}</div>
    </div>
  </div>`;

  await transporter.sendMail({
    from: `"SBA Print Studio" <${from}>`,
    to,
    replyTo: msg.email || undefined,
    subject: `📩 Message contact: ${msg.subject || msg.name} (${msg.phone})`,
    html,
  });
}

export async function sendOrderDiscord(settings: StoreSettings, order: Order, items: OrderItem[], baseUrl: string) {
  const url = settings.discord_webhook_url;
  if (!url) return;
  const logo = items.find(i => i.logo_url)?.logo_url;
  const itemsText = items.map(i => `• **${i.product_name_fr}** x${i.quantity} (${i.color || "-"} / ${i.size || "-"})${i.custom_text ? ` — "${i.custom_text}"` : ""} = ${formatDA(i.line_total, "fr")}`).join("\n").slice(0, 1000);
  const embed: any = {
    title: `🧾 Nouvelle commande ${order.order_code}`,
    color: 0x16a34a,
    fields: [
      { name: "Client", value: `${order.customer_name}\n${order.phone}${order.email ? `\n${order.email}` : ""}`, inline: true },
      { name: "Livraison", value: `${order.wilaya_name} (${order.wilaya_code})\n${order.commune}\n${order.delivery_type === "home" ? "🏠 Domicile" : "🏢 Stop Desk"}`, inline: true },
      { name: "Total COD", value: `**${formatDA(order.total, "fr")}**\n(sous-total ${formatDA(order.subtotal, "fr")} | livraison ${formatDA(order.delivery_fee, "fr")} | remise -${formatDA(order.discount, "fr")})`, inline: false },
      { name: "Articles", value: itemsText || "-", inline: false },
    ],
    footer: { text: "SBA Print Studio — Sidi Bel Abbès" },
    timestamp: new Date().toISOString(),
  };
  if (order.address) embed.fields.push({ name: "Adresse", value: order.address.slice(0, 500), inline: false });
  if (order.notes) embed.fields.push({ name: "Notes", value: order.notes.slice(0, 500), inline: false });
  if (logo && logo.startsWith("http")) embed.thumbnail = { url: logo };
  if (baseUrl) embed.url = `${baseUrl}/admin/orders`;

  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "SBA Print Studio", embeds: [embed] }),
  });
}

export async function sendContactDiscord(settings: StoreSettings, msg: ContactMessage) {
  const url = settings.discord_webhook_url;
  if (!url) return;
  const embed = {
    title: "📩 Nouveau message contact",
    color: 0x0f172a,
    fields: [
      { name: "Nom", value: msg.name, inline: true },
      { name: "Téléphone", value: msg.phone, inline: true },
      { name: "Email", value: msg.email || "-", inline: true },
      { name: "Sujet", value: msg.subject || "-", inline: false },
      { name: "Message", value: (msg.message || "-").slice(0, 1000), inline: false },
    ],
    footer: { text: "SBA Print Studio — Contact Form" },
    timestamp: new Date().toISOString(),
  };
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "SBA Print Studio", embeds: [embed] }),
  });
}

export async function sendTestDiscord(settings: StoreSettings) {
  const url = settings.discord_webhook_url;
  if (!url) throw new Error("Discord webhook URL is not configured");
  const embed = {
    title: "✅ Test Discord — SBA Print Studio",
    color: 0x22c55e,
    description: "Ceci est un message de test. Votre webhook Discord est correctement configuré.\n\nهذه رسالة تجريبية. تم ربط ديسكورد بنجاح.",
    fields: [
      { name: "Studio", value: "Sidi Bel Abbès", inline: true },
      { name: "WhatsApp", value: "0674473811", inline: true },
    ],
    footer: { text: "SBA Print Studio" },
    timestamp: new Date().toISOString(),
  };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "SBA Print Studio", content: "🔔 Test notification", embeds: [embed] }),
  });
  if (!res.ok) throw new Error(`Discord webhook failed: ${res.status} ${await res.text()}`);
}

export async function sendTestEmail(settings: StoreSettings) {
  const to = settings.admin_notification_email || settings.owner_email || "ahmedbousahla@gmail.com";
  const from = settings.smtp_from_email || settings.smtp_user || to;
  const transporter = nodemailer.createTransport({
    host: settings.smtp_host || "smtp.gmail.com",
    port: Number(settings.smtp_port) || 587,
    secure: Boolean(settings.smtp_secure),
    auth: settings.smtp_user ? { user: settings.smtp_user, pass: settings.smtp_pass } : undefined,
  } as any);
  await transporter.sendMail({
    from: `"SBA Print Studio" <${from}>`,
    to,
    subject: "✅ Test Email — SBA Print Studio",
    html: `<div style="font-family:Arial,sans-serif;padding:24px"><h2 style="color:#16a34a">✅ Email test réussi / تم اختبار البريد بنجاح</h2><p>Votre configuration SMTP fonctionne pour <strong>SBA Print Studio</strong> (Sidi Bel Abbès).</p><p>WhatsApp: 0674473811</p></div>`,
  });
}

function escapeHtml(s: string) {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
