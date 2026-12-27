import { createFileRoute, notFound } from "@tanstack/react-router";
import { SharedCard } from "@/components/CardMaker";
import { readCard, roles, shortDay } from "@/lib/night-card";
import { createSeo } from "@/lib/seo";
import { sharePicture } from "@/lib/share-card";

export const Route = createFileRoute("/kart_/$code")({
  loader: ({ params }) => {
    const card = readCard(params.code);
    if (!card) throw notFound();
    return card;
  },
  head: ({ loaderData: card, params }) =>
    createSeo({
      title: card ? `${card.name} | notwork kartı` : "notwork kartı",
      description: card
        ? [
            `Gecede ${roles[card.role].name}.`,
            card.event &&
              `Karttaki gece: ${card.event.title}, ${shortDay(card.event.dateIso)}, ${card.event.city}.`,
            "Kartı görüntüle, sen de kendininkini yap.",
          ]
            .filter(Boolean)
            .join(" ")
        : "Sen de kartını yap.",
      path: `/kart/${params.code}`,
      image: `https://notwork.me${sharePicture("kart", card ? params.code : "yeni")}`,
      imageAlt: card ? `${card.name}, ${roles[card.role].name}` : "notwork kartı",
      imageSize: [1200, 630],
      robots: "noindex, nofollow, noarchive",
    }),
  component: () => <SharedCard card={Route.useLoaderData()} />,
});
