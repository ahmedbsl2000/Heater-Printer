import fs from "fs";
import path from "path";

type RuntimeConfig = {
  database_url?: string;
};

const CONFIG_PATH = path.join(process.cwd(), ".sba-runtime.json");

function readConfig(): RuntimeConfig {
  const g = globalThis as any;
  if (g.__SBA_RUNTIME_CONFIG__) return g.__SBA_RUNTIME_CONFIG__ as RuntimeConfig;

  try {
    const tmp = path.join(process.env.TEMP || process.env.TMP || "/tmp", "sba-runtime.json");
    if (fs.existsSync(tmp)) {
      const data = JSON.parse(fs.readFileSync(tmp, "utf8"));
      g.__SBA_RUNTIME_CONFIG__ = data;
      return data;
    }
  } catch {}

  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const data = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
      g.__SBA_RUNTIME_CONFIG__ = data;
      return data;
    }
  } catch {}

  return {};
}

export function getRuntimeDatabaseUrl(): string | undefined {
  const cfg = readConfig();
  return cfg.database_url || undefined;
}

export function setRuntimeDatabaseUrl(url: string) {
  const g = globalThis as any;
  const cfg: RuntimeConfig = { ...(g.__SBA_RUNTIME_CONFIG__ || {}), database_url: url };
  g.__SBA_RUNTIME_CONFIG__ = cfg;

  try { fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2), "utf8"); return; } catch {}
  try {
    const tmp = path.join(process.env.TEMP || process.env.TMP || "/tmp", "sba-runtime.json");
    fs.writeFileSync(tmp, JSON.stringify(cfg, null, 2), "utf8");
  } catch {}
}

export function clearRuntimeDatabaseUrl() {
  setRuntimeDatabaseUrl("");
  const g = globalThis as any;
  if (g.__SBA_RUNTIME_CONFIG__) g.__SBA_RUNTIME_CONFIG__.database_url = "";
}

export function maskDbUrl(url?: string) {
  if (!url) return "";
  try {
    const u = new URL(url);
    if (u.password) u.password = "****";
    return u.toString();
  } catch {
    return url.replace(/:([^:@/]+)@/, ":****@");
  }
}
