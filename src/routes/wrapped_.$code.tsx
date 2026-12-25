import { createFileRoute, notFound } from "@tanstack/react-router";
import { SharedWrapped } from "@/components/Wrapped";
import { createSeo } from "@/lib/seo";
import { sharePicture } from "@/lib/share-card";
import { readWrapped, wrappedTitle } from "@/lib/wrapped-2026";

export const Route = createFileRoute("/wrapped_/$code")({
  loader: ({ params }) => {
    const mine = readWrapped(params.code);
    if (!mine) throw notFound();
    return mine;
  },
  head: ({ loaderData: mine, params }) =>
    createSeo({
      title: mine ? `${mine.name} | notwork wrapped 2026` : "notwork wrapped 2026",
      description: mine
        ? `${mine.nights.length ? `2026'da ${mine.nights.length} gece` : "2027'ye hazır"}, ${wrappedTitle(mine.nights.length).name}. Sen de kendininkini izle.`
        : "Yılını izle.",
      path: `/wrapped/${params.code}`,
      image: `https://notwork.me${sharePicture("wrapped", mine ? params.code : "2026")}`,
      imageAlt: "notwork wrapped 2026 kartı",
      imageSize: [1200, 630],
      robots: "noindex, nofollow, noarchive",
    }),
  component: () => <SharedWrapped mine={Route.useLoaderData()} />,
});
