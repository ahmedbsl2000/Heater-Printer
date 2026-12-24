// GET /api/file?k=<key> — serve an uploaded client file stored in Netlify Blobs.
import { db, json } from "./_lib.mjs";

export default async (req) => {
  const url = new URL(req.url);
  const key = url.searchParams.get("k") || "";
  if (!key.startsWith("file/")) return json({ ok: false, error: "Fichier introuvable" }, 404);

  const store = db();
  const data = await store.getWithMetadata(key, { type: "arrayBuffer" });
  if (!data || !data.data) return json({ ok: false, error: "Fichier introuvable" }, 404);

  const meta = data.metadata || {};
  const name = String(meta.name || "fichier").replace(/["\r\n]/g, "");
  const type = String(meta.type || "application/octet-stream");
  const asDownload = url.searchParams.get("dl") === "1";

  return new Response(data.data, {
    headers: {
      "content-type": type,
      "content-disposition": `${asDownload ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(name)}`,
      "cache-control": "private, max-age=3600",
      "x-content-type-options": "nosniff"
    }
  });
};

export const config = { path: "/api/file" };
