import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminCookieOptions } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = String(body.password || "");
  const expected = process.env.ADMIN_PASSWORD || "admin123";
  if (password !== expected) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }
  const c = await cookies();
  const opt = adminCookieOptions();
  c.set(opt.name, opt.value, { httpOnly: opt.httpOnly, sameSite: opt.sameSite, path: opt.path, maxAge: opt.maxAge, secure: opt.secure });
  return NextResponse.json({ ok: true });
}
