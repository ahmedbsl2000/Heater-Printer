import { NextResponse } from "next/server";
import { getSettings } from "@/lib/data";

export async function GET() {
  const s = await getSettings();
  return NextResponse.json({
    settings: {
      store_name_ar: s.store_name_ar,
      store_name_fr: s.store_name_fr,
      location_ar: s.location_ar,
      location_fr: s.location_fr,
      phone: s.phone,
      whatsapp: s.whatsapp,
      owner_email: s.owner_email,
      payment_method_ar: s.payment_method_ar,
      payment_method_fr: s.payment_method_fr,
      currency_ar: s.currency_ar,
      currency_fr: s.currency_fr,
      hero_title_ar: s.hero_title_ar,
      hero_title_fr: s.hero_title_fr,
      hero_sub_ar: s.hero_sub_ar,
      hero_sub_fr: s.hero_sub_fr,
      about_ar: s.about_ar,
      about_fr: s.about_fr,
      facebook_url: s.facebook_url,
      instagram_url: s.instagram_url,
      tiktok_url: s.tiktok_url,
    },
  });
}
