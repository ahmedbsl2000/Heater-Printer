import { NextRequest, NextResponse } from "next/server";
import { getOrderByCodeAndPhone } from "@/lib/data";

export async function GET(req: NextRequest) {
  const code = (req.nextUrl.searchParams.get("code") || "").trim();
  const phone = (req.nextUrl.searchParams.get("phone") || "").trim();
  if (!code || !phone) return NextResponse.json({ error: "Missing code or phone" }, { status: 400 });
  const order = await getOrderByCodeAndPhone(code, phone);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order });
}
