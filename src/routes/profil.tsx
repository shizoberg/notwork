import { createFileRoute } from "@tanstack/react-router";
import { MemberProfilePage } from "@/components/MemberProfilePage";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/profil")({
  head: () =>
    createNoIndexSeo({
      title: "Notwork Üye Profili",
      description: "Doğrulanmış Notwork üye profilini düzenle.",
      path: "/profil",
    }),
  component: MemberProfilePage,
});
