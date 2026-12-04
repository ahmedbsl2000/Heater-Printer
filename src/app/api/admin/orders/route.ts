import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const sql = getDb();
  const rows = await sql`SELECT o.*, (SELECT COUNT(*)::int FROM order_items oi WHERE oi.order_id=o.id) as item_count FROM orders o ORDER BY created_at DESC LIMIT 300`;
  return NextResponse.json({ orders: rows });
}
