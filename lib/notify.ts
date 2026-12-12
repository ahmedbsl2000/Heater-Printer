import nodemailer from 'nodemailer'
import { sql } from './db'
import { formatNumber } from './format'
import { getSettings } from './queries'
import type { ContactMessage, Order, OrderItem, StoreSettings } from './types'

type Result = { ok: boolean; error?: string }

function escapeHtml(value: string | number | null | undefined) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function truncate(value: string, max: number) {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value
}

export async function sendDiscord(settings: StoreSettings, payload: object): Promise<Result> {
  if (!settings.discord_enabled) return { ok: false, error: 'Discord disabled' }
  const url = settings.discord_webhook_url?.trim()
  if (!url || !/^https:\/\/(discord|discordapp)\.com\/api\/webhooks\//.test(url)) {
    return { ok: false, error: 'Missing or invalid Discord webhook URL' }
  }
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return { ok: false, error: `Discord responded ${res.status}` }
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Discord request failed' }
  }
}

export async function sendEmail(
  settings: StoreSettings,
  message: { subject: string; html: string; replyTo?: string },
): Promise<Result> {
  if (!settings.smtp_enabled) return { ok: false, error: 'SMTP disabled' }
  if (!settings.smtp_host || !settings.smtp_user || !settings.smtp_pass) {
    return { ok: false, error: 'SMTP host, user or password missing' }
  }
  try {
    const transporter = nodemailer.createTransport({
      host: settings.smtp_host,
      port: settings.smtp_port,
      secure: Number(settings.smtp_port) === 465,
      auth: { user: settings.smtp_user, pass: settings.smtp_pass },
      connectionTimeout: 10000,
    })
    await transporter.sendMail({
      from: `"${settings.store_name_fr}" <${settings.smtp_from_email || settings.smtp_user}>`,
      to: settings.admin_notification_email || settings.owner_email,
      subject: message.subject,
      html: message.html,
      replyTo: message.replyTo,
    })
    return { ok: true }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'SMTP send failed' }
  }
}

function orderEmbed(order: Order, items: OrderItem[]) {
  const itemLines = items
    .map(
      (i) =>
        `• **${i.item_name_ar}** ×${i.quantity}${i.color ? ` | ${i.color}` : ''}${i.size ? ` | ${i.size}` : ''} — ${formatNumber(i.line_total_dzd)} دج${i.custom_text ? `\n  ✎ ${i.custom_text}` : ''}${i.logo_url ? `\n  [Logo / Design](${i.logo_url})` : ''}`,
    )
    .join('\n')
  const firstLogo = items.find((i) => i.logo_url)?.logo_url
  return {
    username: 'Heat Press Studio',
    embeds: [
      {
        title: `🧾 طلبية جديدة #${order.order_code}`,
        color: 0x2457c5,
        fields: [
          { name: 'الزبون', value: order.customer_name, inline: true },
          { name: 'الهاتف', value: order.phone, inline: true },
          { name: 'الولاية / البلدية', value: `${order.wilaya_code} - ${order.wilaya_name} / ${order.commune}`, inline: false },
          { name: 'التوصيل', value: order.delivery_type === 'desk' ? 'مكتب التوصيل (Stop Desk)' : 'توصيل للمنزل', inline: true },
          { name: 'COD — المبلغ عند الاستلام', value: `**${formatNumber(order.total_dzd)} دج**`, inline: true },
          { name: 'المنتجات', value: truncate(itemLines || '-', 1024), inline: false },
          ...(order.notes ? [{ name: 'ملاحظات', value: truncate(order.notes, 1024), inline: false }] : []),
        ],
        ...(firstLogo ? { image: { url: firstLogo } } : {}),
        timestamp: new Date(order.created_at).toISOString(),
      },
    ],
  }
}

function orderEmailHtml(order: Order, items: OrderItem[], settings: StoreSettings) {
  const rows = items
    .map(
      (i) => `<tr>
        <td style="padding:8px;border-bottom:1px solid #e5e5e5">${escapeHtml(i.item_name_ar)}<br><small>${escapeHtml(i.item_name_fr)}</small></td>
        <td style="padding:8px;border-bottom:1px solid #e5e5e5;text-align:center">${i.quantity}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e5e5">${escapeHtml([i.color, i.size].filter(Boolean).join(' / '))}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e5e5">${escapeHtml(i.custom_text)}${i.logo_url ? `<br><a href="${escapeHtml(i.logo_url)}">تحميل الشعار / Télécharger le logo</a>` : ''}</td>
        <td style="padding:8px;border-bottom:1px solid #e5e5e5;white-space:nowrap">${formatNumber(i.line_total_dzd)} دج</td>
      </tr>`,
    )
    .join('')
  return `<div dir="rtl" style="font-family:Arial,sans-serif;color:#1b2336;max-width:640px;margin:auto">
    <h2 style="color:#2457c5">طلبية جديدة #${escapeHtml(order.order_code)}</h2>
    <p><strong>الزبون:</strong> ${escapeHtml(order.customer_name)}<br>
    <strong>الهاتف:</strong> <a href="tel:${escapeHtml(order.phone)}">${escapeHtml(order.phone)}</a><br>
    <strong>الولاية:</strong> ${order.wilaya_code} - ${escapeHtml(order.wilaya_name)} / ${escapeHtml(order.commune)}<br>
    <strong>العنوان:</strong> ${escapeHtml(order.address)}<br>
    <strong>التوصيل:</strong> ${order.delivery_type === 'desk' ? 'مكتب التوصيل (Stop Desk)' : 'توصيل للمنزل'}</p>
    ${order.notes ? `<p><strong>ملاحظات:</strong> ${escapeHtml(order.notes)}</p>` : ''}
    <table style="width:100%;border-collapse:collapse;font-size:14px">
      <thead><tr style="background:#f1f3f8"><th style="padding:8px;text-align:right">المنتج</th><th>الكمية</th><th style="text-align:right">اللون/المقاس</th><th style="text-align:right">النص/الشعار</th><th style="text-align:right">السعر</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p>مجموع المنتجات: ${formatNumber(order.subtotal_dzd)} دج<br>
    التوصيل: ${formatNumber(order.delivery_fee_dzd)} دج</p>
    <p style="font-size:18px;background:#fff4d6;padding:12px;border-radius:8px"><strong>COD — المبلغ الواجب تحصيله: ${formatNumber(order.total_dzd)} دج</strong></p>
    <p style="color:#666;font-size:12px">${escapeHtml(settings.store_name_ar)} — ${escapeHtml(settings.city_ar)}</p>
  </div>`
}

export async function notifyNewOrder(orderId: number) {
  try {
    const [settings, orderRows, items] = await Promise.all([
      getSettings(),
      sql`SELECT * FROM orders WHERE id = ${orderId}`,
      sql`SELECT * FROM order_items WHERE order_id = ${orderId} ORDER BY id`,
    ])
    const order = orderRows[0] as Order | undefined
    if (!order) return
    const [discord, email] = await Promise.all([
      sendDiscord(settings, orderEmbed(order, items as unknown as OrderItem[])),
      sendEmail(settings, {
        subject: `طلبية جديدة #${order.order_code} — ${formatNumber(order.total_dzd)} دج`,
        html: orderEmailHtml(order, items as unknown as OrderItem[], settings),
      }),
    ])
    if (!discord.ok) console.warn('Order Discord notification skipped:', discord.error)
    if (!email.ok) console.warn('Order email notification skipped:', email.error)
  } catch (error) {
    console.error('notifyNewOrder failed', error)
  }
}

export async function notifyContact(message: Omit<ContactMessage, 'id' | 'is_read' | 'created_at'>) {
  try {
    const settings = await getSettings()
    const [discord, email] = await Promise.all([
      sendDiscord(settings, {
        username: 'Heat Press Studio',
        embeds: [
          {
            title: '✉️ رسالة جديدة من الموقع',
            color: 0xf2b134,
            fields: [
              { name: 'الاسم', value: message.name, inline: true },
              { name: 'الهاتف', value: message.phone, inline: true },
              ...(message.email ? [{ name: 'البريد', value: message.email, inline: true }] : []),
              ...(message.subject ? [{ name: 'نوع المشروع', value: message.subject, inline: false }] : []),
              { name: 'الرسالة', value: truncate(message.message, 1024), inline: false },
            ],
            timestamp: new Date().toISOString(),
          },
        ],
      }),
      sendEmail(settings, {
        subject: `رسالة جديدة من ${message.name} — ${message.subject ?? 'تواصل'}`,
        replyTo: message.email ?? undefined,
        html: `<div dir="rtl" style="font-family:Arial,sans-serif;color:#1b2336">
          <h2 style="color:#2457c5">رسالة جديدة من الموقع</h2>
          <p><strong>الاسم:</strong> ${escapeHtml(message.name)}<br>
          <strong>الهاتف:</strong> <a href="tel:${escapeHtml(message.phone)}">${escapeHtml(message.phone)}</a><br>
          <strong>البريد:</strong> ${escapeHtml(message.email ?? '-')}<br>
          <strong>نوع المشروع:</strong> ${escapeHtml(message.subject ?? '-')}</p>
          <p style="white-space:pre-wrap;background:#f1f3f8;padding:12px;border-radius:8px">${escapeHtml(message.message)}</p>
        </div>`,
      }),
    ])
    if (!discord.ok) console.warn('Contact Discord notification skipped:', discord.error)
    if (!email.ok) console.warn('Contact email notification skipped:', email.error)
  } catch (error) {
    console.error('notifyContact failed', error)
  }
}

export function testOrderEmbed() {
  const now = new Date().toISOString()
  return orderEmbed(
    {
      id: 0,
      order_code: 'CMD-TEST',
      customer_name: 'زبون تجريبي',
      phone: '0674473811',
      wilaya_code: 22,
      wilaya_name: 'سيدي بلعباس',
      commune: 'سيدي بلعباس',
      address: 'حي تجريبي',
      delivery_type: 'home',
      notes: 'هذه طلبية تجريبية من لوحة التحكم',
      subtotal_dzd: 4750,
      discount_dzd: 1250,
      delivery_fee_dzd: 300,
      total_dzd: 5050,
      production_cost_dzd: 900,
      status: 'pending',
      lang: 'ar',
      created_at: now,
    },
    [
      {
        id: 0,
        order_id: 0,
        item_name_ar: 'كوب شخصي',
        item_name_fr: 'Mug personnalisé',
        color: 'أبيض',
        size: '330 ml',
        custom_text: 'Ahmed ❤ 2026',
        logo_url: null,
        quantity: 5,
        unit_price_dzd: 950,
        line_total_dzd: 4750,
        unit_cost_dzd: 180,
      },
    ],
  )
}
