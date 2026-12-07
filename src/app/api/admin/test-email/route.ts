import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { sendTestEmail } from "@/lib/notify";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const settings = await getSettings();
    await sendTestEmail(settings);
    return NextResponse.json({ ok: true, message: "Test email sent" });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to send test email" }, { status: 500 });
  }
}
