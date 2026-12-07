import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/data";
import { isValidDzPhone } from "@/lib/utils";
import { sendContactEmail, sendContactDiscord } from "@/lib/notify";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone, email, subject, message } = body || {};
    if (!name || !phone || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (!isValidDzPhone(phone)) {
      return NextResponse.json({ error: "Invalid phone number" }, { status: 400 });
    }
    const sql = getDb();
    const rows = await sql`
      INSERT INTO contact_messages (name, phone, email, subject, message, status)
      VALUES (${String(name).slice(0,200)}, ${String(phone).slice(0,30)}, ${String(email||"").slice(0,255)}, ${String(subject||"").slice(0,255)}, ${String(message).slice(0,5000)}, 'new')
      RETURNING *`;
    const msg = rows[0] as any;
    const settings = await getSettings().catch(() => null);
    if (settings) {
      await Promise.allSettled([
        sendContactEmail(settings, msg),
        sendContactDiscord(settings, msg),
      ]);
    }
    return NextResponse.json({ ok: true, id: msg.id });
  } catch (e: any) {
    console.error("Contact error", e);
    return NextResponse.json({ error: e?.message || "Failed to send message" }, { status: 500 });
  }
}
