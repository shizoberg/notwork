import { createFileRoute } from "@tanstack/react-router";
import { PublicMemberProfilePage } from "@/components/PublicMemberProfilePage";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/u/$username")({
  head: () =>
    createNoIndexSeo({
      title: "ntw.business | Notwork Üye Kartı",
      description: "Doğrulanmış Notwork üyesinin referanslı business kartı.",
      path: "/u",
    }),
  component: () => <PublicMemberProfilePage username={Route.useParams().username} />,
});
