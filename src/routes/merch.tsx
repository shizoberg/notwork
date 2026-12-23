import { createFileRoute } from "@tanstack/react-router";
import { MerchShop } from "@/components/MerchShop";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/merch")({
  head: () =>
    createSeo({
      title: "notwork Merch | ntw Sticker, Anahtarlık ve Tişört",
      description:
        "ntw sticker paketi, notwork anahtarlık ve ntw tişört ürünlerini keşfet. notwork community ruhunu yanında taşı.",
      path: "/merch",
      keywords: [
        "notwork merch",
        "ntw sticker",
        "notwork anahtarlık",
        "ntw tişört",
        "notwork ürünleri",
      ],
    }),
  component: () => <MerchShop language="tr" />,
});
