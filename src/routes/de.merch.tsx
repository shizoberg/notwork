import { createFileRoute } from "@tanstack/react-router";
import { germanySeo } from "@/components/germany/GermanySite";
import { MerchShop } from "@/components/MerchShop";

export const Route = createFileRoute("/de/merch")({
  head: () => germanySeo("/de/merch", "Merch", "Merch bei notwork."),
  component: () => <MerchShop language="de" />,
});
