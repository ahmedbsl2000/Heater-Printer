import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const status = String(body.status || "");
  const allowed = ["pending", "printing", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  const sql = getDb();
  await sql`UPDATE orders SET status=${status} WHERE id=${Number(id)}`;
  return NextResponse.json({ ok: true });
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const sql = getDb();
  const rows = await sql`SELECT * FROM orders WHERE id=${Number(id)} LIMIT 1`;
  if (!rows.length) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const items = await sql`SELECT * FROM order_items WHERE order_id=${Number(id)} ORDER BY id ASC`;
  return NextResponse.json({ order: rows[0], items });
}
