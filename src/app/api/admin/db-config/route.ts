import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { getDb, resetDbConnection } from "@/lib/db";
import { getRuntimeDatabaseUrl, setRuntimeDatabaseUrl, clearRuntimeDatabaseUrl, maskDbUrl } from "@/lib/runtime-config";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const runtime = getRuntimeDatabaseUrl() || "";
  const envUrl = process.env.DATABASE_URL || process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL || process.env.POSTGRES_PRISMA_URL || process.env.SUPABASE_POSTGRES_URL || "";
  return NextResponse.json({
    configured: Boolean(runtime || envUrl),
    source: runtime ? "runtime" : (envUrl ? "env" : "none"),
    runtime_masked: maskDbUrl(runtime),
    env_masked: maskDbUrl(envUrl),
    has_runtime: Boolean(runtime),
    has_env: Boolean(envUrl),
  });
}

export async function POST(req: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const previous = getRuntimeDatabaseUrl() || "";
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "save");
    if (action === "clear") {
      clearRuntimeDatabaseUrl();
      resetDbConnection();
      return NextResponse.json({ ok: true, message: "Runtime DATABASE_URL cleared. Falling back to environment variable if set." });
    }
    const url = String(body.database_url || "").trim();
    if (!url) return NextResponse.json({ error: "database_url is required" }, { status: 400 });
    if (!/^postgres(ql)?:\/\//i.test(url)) return NextResponse.json({ error: "Invalid Postgres URL" }, { status: 400 });

    // Test connection before saving
    setRuntimeDatabaseUrl(url);
    resetDbConnection();
    const sql = getDb();
    await sql`SELECT 1 as ok`;

    return NextResponse.json({ ok: true, message: "Database connection saved and tested successfully.", runtime_masked: maskDbUrl(url) });
  } catch (e: any) {
    // restore previous runtime value on failure
    try {
      if (previous) setRuntimeDatabaseUrl(previous);
      else clearRuntimeDatabaseUrl();
      resetDbConnection();
    } catch {}
    return NextResponse.json({ error: e?.message || "Failed to save database URL" }, { status: 500 });
  }
}
