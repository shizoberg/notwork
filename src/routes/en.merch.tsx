import { createFileRoute } from "@tanstack/react-router";
import { MerchShop } from "@/components/MerchShop";

export const Route = createFileRoute("/en/merch")({
  head: () => ({ meta: [{ title: "Merch | notwork" }] }),
  component: () => <MerchShop language="en" />,
});
