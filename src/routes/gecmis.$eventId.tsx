import { createFileRoute, notFound } from "@tanstack/react-router";
import { PastEventPage } from "@/components/PastEventPage";
import { nightBreadcrumb } from "@/lib/networking-pages";
import { createSeo } from "@/lib/seo";
import { archivePhotos, catalogEvents } from "@/lib/event-catalog";
import { eventConfig } from "./22-kasim";

/** Past nights without a page of their own. */
export const Route = createFileRoute("/gecmis/$eventId")({
  loader: ({ params }) => {
    const event = catalogEvents.find((item) => item.id === params.eventId && !item.href);
    if (!event) throw notFound();
    return event;
  },
  head: ({ loaderData }) =>
    loaderData
      ? createSeo({
          title: `${loaderData.title} | ${loaderData.date}`,
          description: loaderData.summary,
          path: `/gecmis/${loaderData.id}`,
          breadcrumb: nightBreadcrumb("İzmir", loaderData.title, `/gecmis/${loaderData.id}`),
        })
      : {},
  component: function ArchiveEvent() {
    const event = Route.useLoaderData();
    const cover = archivePhotos[event.id] ?? event.image;
    return (
      <PastEventPage
        title={event.title.replace("notwork · ", "")}
        date={event.date}
        venue={event.venue}
        summary={event.summary}
        photos={[...new Set([cover, ...eventConfig.communityGallery])]}
      />
    );
  },
});
