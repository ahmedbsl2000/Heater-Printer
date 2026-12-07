import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSettings, getWilayas, getProducts } from "@/lib/data";
import { orderCode, isValidDzPhone } from "@/lib/utils";
import { sendOrderEmail, sendOrderDiscord } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { customer_name, phone, email, wilaya_code, commune, delivery_type, address, notes, items } = body || {};

    if (!customer_name || !phone || !wilaya_code || !commune || !delivery_type || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!isValidDzPhone(phone)) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }

    const [settings, wilayas, products] = await Promise.all([getSettings(), getWilayas(), getProducts()]);
    const wilaya = wilayas.find(w => w.code === wilaya_code);
    if (!wilaya) return NextResponse.json({ error: "Invalid wilaya" }, { status: 400 });

    const delivery_fee = delivery_type === "desk" ? wilaya.delivery_desk : wilaya.delivery_home;

    // Recompute prices server-side for integrity
    const normalizedItems = items.map((it: any) => {
      const product = products.find(p => p.id === Number(it.product_id) || p.slug === it.product_slug);
      const qty = Math.max(1, Math.min(999, Number(it.quantity) || 1));
      const unit = product ? (qty >= 5 ? product.pack5_price : product.base_price) : Math.max(0, Number(it.unit_price) || 0);
      const line = unit * qty;
      return {
        product_id: product?.id ?? null,
        product_name_ar: product?.name_ar || it.product_name_ar || "منتج",
        product_name_fr: product?.name_fr || it.product_name_fr || "Produit",
        quantity: qty,
        unit_price: unit,
        line_total: line,
        color: String(it.color || "").slice(0, 50),
        size: String(it.size || "").slice(0, 50),
        custom_text: String(it.custom_text || "").slice(0, 200),
        logo_url: String(it.logo_url || "").slice(0, 2000000), // allow data-url
        mockup_snapshot: "",
        production_cost: product?.production_cost ?? 0,
      };
    });

    const subtotal = normalizedItems.reduce((s: number, it: any) => s + it.line_total, 0);
    // discount is informational (difference vs base price) - we already applied pack price in unit
    const baseTotal = normalizedItems.reduce((s: number, it: any) => {
      const p = products.find(pp => pp.id === it.product_id);
      return s + (p ? p.base_price * it.quantity : it.line_total);
    }, 0);
    const discount = Math.max(0, baseTotal - subtotal);
    const total = subtotal + delivery_fee;
    const code = orderCode();

    const sql = getDb();
    const inserted = await sql`
      INSERT INTO orders (order_code, customer_name, phone, email, wilaya_code, wilaya_name, commune, delivery_type, address, notes, subtotal, discount, delivery_fee, total, status)
      VALUES (${code}, ${String(customer_name).slice(0,200)}, ${String(phone).slice(0,30)}, ${String(email||"").slice(0,255)}, ${wilaya.code}, ${wilaya.name_fr}, ${String(commune).slice(0,150)}, ${delivery_type === "desk" ? "desk" : "home"}, ${String(address||"").slice(0,500)}, ${String(notes||"").slice(0,1000)}, ${subtotal}, ${discount}, ${delivery_fee}, ${total}, 'pending')
      RETURNING *`;
    const order = inserted[0] as any;

    for (const it of normalizedItems) {
      await sql`
        INSERT INTO order_items (order_id, product_id, product_name_ar, product_name_fr, quantity, unit_price, line_total, color, size, custom_text, logo_url, mockup_snapshot, production_cost)
        VALUES (${order.id}, ${it.product_id}, ${it.product_name_ar}, ${it.product_name_fr}, ${it.quantity}, ${it.unit_price}, ${it.line_total}, ${it.color}, ${it.size}, ${it.custom_text}, ${it.logo_url}, ${it.mockup_snapshot}, ${it.production_cost})`;
    }

    const fullOrder = { ...order, wilaya_name: wilaya.name_fr };
    // fire notifications (best-effort)
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || (req.headers.get("origin") || "");
    await Promise.allSettled([
      sendOrderEmail(settings, fullOrder, normalizedItems as any),
      sendOrderDiscord(settings, fullOrder, normalizedItems as any, baseUrl),
    ]);

    return NextResponse.json({ ok: true, order_code: code, order_id: order.id, total });
  } catch (e: any) {
    console.error("Order error", e);
    return NextResponse.json({ error: e?.message || "Failed to create order" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true });
}
