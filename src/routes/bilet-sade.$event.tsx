import { createFileRoute, notFound } from "@tanstack/react-router";
import { ShortTicketPage } from "@/components/ShortTicketPage";
import { createNoIndexSeo } from "@/lib/seo";
import { eventConfig as izmir } from "./17-ocak";
import { eventConfig as ankara } from "./20-ocak";
import { eventConfig as kulis } from "./23-ocak";

const sahneLead = "3 başarısızlık hikayesi dinle, sonra Match ile grubunla tanış.";
const pages = {
  "17-ocak": { config: izmir, lead: sahneLead },
  "20-ocak": { config: ankara, lead: sahneLead },
  "23-ocak": {
    config: kulis,
    lead: "İşte yaşadığın mobbingi isimsiz yaz, sahnede birlikte konuşalım.",
  },
};

// The short alternative to the January ticket pages. Not linked from the site and not indexed.
export const Route = createFileRoute("/bilet-sade/$event")({
  beforeLoad: ({ params }) => {
    if (!Object.hasOwn(pages, params.event)) throw notFound();
  },
  head: ({ params }) =>
    createNoIndexSeo({
      title: "notwork bilet",
      description: "notwork etkinlik bileti",
      path: `/bilet-sade/${params.event}`,
    }),
  component: ShortTicket,
});

function ShortTicket() {
  const { event } = Route.useParams();
  const page = pages[event as keyof typeof pages];
  return <ShortTicketPage key={event} {...page} />;
}
