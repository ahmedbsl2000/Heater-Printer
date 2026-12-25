// GET /api/config — public site settings (no secrets).
import { getSettings, publicSettings, json, DEFAULT_SETTINGS } from "./_lib.mjs";

export default async () => {
  try {
    const settings = await getSettings();
    const notifications = Boolean(settings.discordWebhook || process.env.DISCORD_WEBHOOK_URL);
    return json({ ok: true, settings: publicSettings(settings), notifications });
  } catch (err) {
    // Le site reste utilisable avec le catalogue intégré (data/catalogue.js).
    return json({ ok: true, settings: publicSettings(DEFAULT_SETTINGS), notifications: false, degraded: true });
  }
};

export const config = { path: "/api/config" };
