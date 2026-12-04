import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { sendTestDiscord } from "@/lib/notify";

export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const settings = await getSettings();
    await sendTestDiscord(settings);
    return NextResponse.json({ ok: true, message: "Test Discord sent" });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Failed to send test Discord" }, { status: 500 });
  }
}
