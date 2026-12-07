import { NextRequest, NextResponse } from "next/server";
import { getSettings } from "@/lib/data";

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });

    // size guard (5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 5MB)" }, { status: 400 });
    }

    const settings = await getSettings().catch(() => null);
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME || settings?.cloudinary_cloud_name;
    const preset = process.env.CLOUDINARY_UPLOAD_PRESET || settings?.cloudinary_upload_preset;

    // If Cloudinary configured, upload there (Netlify-safe, no disk write)
    if (cloudName && preset) {
      const up = new FormData();
      up.append("file", file);
      up.append("upload_preset", preset);
      up.append("folder", "sba-print-studio");
      const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: "POST",
        body: up,
      });
      const data = await res.json();
      if (!res.ok) {
        return NextResponse.json({ error: data?.error?.message || "Cloudinary upload failed" }, { status: 500 });
      }
      return NextResponse.json({ url: data.secure_url, provider: "cloudinary" });
    }

    // Fallback: return a data URL (client may also send already-compressed dataURL directly).
    // For server-side fallback, read file as base64.
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const mime = file.type || "image/png";
    const base64 = buffer.toString("base64");
    const dataUrl = `data:${mime};base64,${base64}`;
    // Guard against overly large payloads in DB
    if (dataUrl.length > 1_500_000) {
      return NextResponse.json({ error: "Image too large for fallback storage. Please use a smaller image or configure Cloudinary." }, { status: 413 });
    }
    return NextResponse.json({ url: dataUrl, provider: "data-url" });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Upload failed" }, { status: 500 });
  }
}
