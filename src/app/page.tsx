import { getSettings, getProducts, getPromos, getWilayas } from "@/lib/data";
import { Providers } from "@/components/Providers";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [settings, products, promos, wilayas] = await Promise.all([
    getSettings(),
    getProducts(),
    getPromos(),
    getWilayas(),
  ]);
  return (
    <Providers>
      <HomeClient settings={settings} products={products} promos={promos} wilayas={wilayas} />
    </Providers>
  );
}
