import postgres from "postgres";
import { getRuntimeDatabaseUrl } from "./runtime-config";

type Sql = ReturnType<typeof postgres>;

let _sql: Sql | null = null;
let _sqlUrl: string | null = null;

function getDatabaseUrl() {
  return (
    getRuntimeDatabaseUrl() ||
    process.env.DATABASE_URL ||
    process.env.SUPABASE_DB_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.SUPABASE_POSTGRES_URL
  );
}

export function getDb(): Sql {
  const url = getDatabaseUrl();
  if (!url) throw new Error("DATABASE_URL is not set (set it in /admin/settings or in environment variables)");
  if (_sql && _sqlUrl === url) return _sql;
  // reset if URL changed
  if (_sql) {
    try { (_sql as any).end?.({ timeout: 1 }); } catch {}
  }
  _sql = postgres(url, {
    max: 1,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false,
  });
  _sqlUrl = url;
  return _sql;
}

export function resetDbConnection() {
  if (_sql) {
    try { (_sql as any).end?.({ timeout: 1 }); } catch {}
  }
  _sql = null;
  _sqlUrl = null;
}
