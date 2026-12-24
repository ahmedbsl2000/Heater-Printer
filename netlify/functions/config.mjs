// GET /api/config — public site settings (no secrets).
import { getSettings, publicSettings, json } from "./_lib.mjs";

export default async () => {
  const settings = await getSettings();
  const notifications = Boolean(settings.discordWebhook || process.env.DISCORD_WEBHOOK_URL);
  return json({ ok: true, settings: publicSettings(settings), notifications });
};

export const config = { path: "/api/config" };
