import { createFileRoute, notFound } from "@tanstack/react-router";
import { MerchProductPage } from "@/components/MerchShop";
import { merch } from "@/lib/merch";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/merch_/$id")({
  loader: ({ params }) => {
    const product = merch.find((item) => item.id === params.id);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData, params }) =>
    createSeo({
      title: `${loaderData?.name ?? "Ürün"} | notwork Merch`,
      description: loaderData?.text ?? "notwork ürünleri",
      path: `/merch/${params.id}`,
      keywords: ["notwork merch"],
      breadcrumb: [
        ["Merch", "/merch"],
        [loaderData?.name ?? "Ürün", `/merch/${params.id}`],
      ],
      ...(loaderData && {
        image: `https://notwork.me/community/${loaderData.photos[0].n}.jpg`,
        imageAlt: loaderData.photos[0].alt,
      }),
    }),
  component: () => <MerchProductPage key={Route.useParams().id} product={Route.useLoaderData()} />,
});
