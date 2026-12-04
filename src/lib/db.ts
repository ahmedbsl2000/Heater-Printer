import { neon } from "@neondatabase/serverless";

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

// helper to run tagged SQL
export const sql = (...args: Parameters<ReturnType<typeof neon>>) => {
  const db = getDb();
  // @ts-expect-error neon tagged
  return db(...args);
};
