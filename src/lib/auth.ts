import { createHmac } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "sba_admin";

function secret() {
  return process.env.ADMIN_PASSWORD || "admin123";
}

export function adminToken() {
  return createHmac("sha256", secret()).update("sba-admin-session").digest("hex");
}

export async function isAdmin() {
  const c = await cookies();
  return c.get(COOKIE)?.value === adminToken();
}

export function adminCookieOptions() {
  return {
    name: COOKIE,
    value: adminToken(),
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  };
}
