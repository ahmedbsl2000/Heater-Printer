import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSettings } from "@/lib/data";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const settings = await getSettings();
  return NextResponse.json({ settings });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await req.json();
    const s = body || {};
    const sql = getDb();
    await sql`
      UPDATE store_settings SET
        store_name_ar=${s.store_name_ar || ""}, store_name_fr=${s.store_name_fr || ""},
        location_ar=${s.location_ar || ""}, location_fr=${s.location_fr || ""},
        phone=${s.phone || ""}, whatsapp=${s.whatsapp || ""},
        owner_email=${s.owner_email || ""}, admin_notification_email=${s.admin_notification_email || ""},
        payment_method_ar=${s.payment_method_ar || ""}, payment_method_fr=${s.payment_method_fr || ""},
        currency_ar=${s.currency_ar || "دج"}, currency_fr=${s.currency_fr || "DA"},
        hero_title_ar=${s.hero_title_ar || ""}, hero_title_fr=${s.hero_title_fr || ""},
        hero_sub_ar=${s.hero_sub_ar || ""}, hero_sub_fr=${s.hero_sub_fr || ""},
        about_ar=${s.about_ar || ""}, about_fr=${s.about_fr || ""},
        facebook_url=${s.facebook_url || ""}, instagram_url=${s.instagram_url || ""}, tiktok_url=${s.tiktok_url || ""},
        cloudinary_cloud_name=${s.cloudinary_cloud_name || ""}, cloudinary_upload_preset=${s.cloudinary_upload_preset || ""},
        discord_webhook_url=${s.discord_webhook_url || ""},
        smtp_host=${s.smtp_host || "smtp.gmail.com"}, smtp_port=${Number(s.smtp_port) || 587},
        smtp_user=${s.smtp_user || ""}, smtp_pass=${s.smtp_pass || ""}, smtp_from_email=${s.smtp_from_email || ""},
        smtp_secure=${Boolean(s.smtp_secure)},
        updated_at=NOW()
      WHERE id=1`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to save" }, { status: 500 });
  }
}
