import type { EventProductConfig } from "@/components/EventProductPage";
import { calendarEvent } from "./event-calendar";
import { isUpcoming } from "./site-events";

const siteUrl = "https://notwork.me";

export type StructuredData = Record<string, unknown>;

export const notworkOrganizationId = `${siteUrl}/#organization`;

export const notworkSiteStructuredData: StructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": notworkOrganizationId,
      name: "notwork",
      alternateName: ["notwork İzmir", "notwork network club"],
      url: siteUrl,
      logo: `${siteUrl}/favicon.svg`,
      image: `${siteUrl}/notwork-social.png`,
      description:
        "İzmir'den çıkan network club. İzmir, Ankara ve Münih'te, başarısızlık hikayelerinin anlatıldığı ve katılımcıların eşleşip tanıştığı networking geceleri düzenler.",
      areaServed: [
        { "@type": "City", name: "İzmir" },
        { "@type": "City", name: "Ankara" },
        { "@type": "City", name: "Münih" },
      ],
      founder: { "@type": "Person", name: "Berk Aktaş" },
      knowsAbout: [
        "networking etkinlikleri",
        "başarısızlık hikayeleri",
        "topluluk",
        "etkinlikte eşleştirme",
      ],
      sameAs: ["https://www.instagram.com/notwork.ntw/", "https://www.youtube.com/@notwork-izmir"],
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "community and event inquiries",
        email: "berk@notwork.me",
        availableLanguage: ["Turkish", "English"],
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      url: siteUrl,
      name: "notwork",
      alternateName: "notwork network club",
      inLanguage: "tr-TR",
      publisher: { "@id": notworkOrganizationId },
    },
  ],
};

type EventStructuredDataOptions = {
  name: string;
  description: string;
  path: string;
  startDate: string;
  endDate: string;
  venueName: string;
  addressLocality: string;
  addressRegion?: string;
  images: string[];
  ticketUrl: string;
  lowPrice: number;
  highPrice: number;
  /** Google Maps link of the venue. */
  mapUrl?: string;
  videos?: Array<{
    name: string;
    description: string;
    contentUrl: string;
    thumbnailUrl: string;
    uploadDate: string;
  }>;
};

export function createEventStructuredData({
  name,
  description,
  path,
  startDate,
  endDate,
  venueName,
  addressLocality,
  addressRegion = "İzmir",
  images,
  ticketUrl,
  lowPrice,
  highPrice,
  mapUrl,
  videos = [],
}: EventStructuredDataOptions): StructuredData {
  const eventUrl = `${siteUrl}${path}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Event",
        "@id": `${eventUrl}/#event`,
        name,
        description,
        url: eventUrl,
        image: images.map(toAbsoluteUrl),
        startDate,
        endDate,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
        inLanguage: "tr-TR",
        location: {
          "@type": "Place",
          name: venueName,
          ...(mapUrl && { hasMap: mapUrl }),
          address: {
            "@type": "PostalAddress",
            addressLocality,
            addressRegion,
            addressCountry: "TR",
          },
        },
        organizer: { "@id": notworkOrganizationId },
        offers: {
          "@type": "AggregateOffer",
          url: ticketUrl,
          priceCurrency: "TRY",
          lowPrice,
          highPrice,
          offerCount: 2,
          availability: "https://schema.org/InStock",
        },
      },
      ...videos.map((video, index) => ({
        "@type": "VideoObject",
        "@id": `${eventUrl}/#video-${index + 1}`,
        name: video.name,
        description: video.description,
        contentUrl: toAbsoluteUrl(video.contentUrl),
        thumbnailUrl: toAbsoluteUrl(video.thumbnailUrl),
        uploadDate: video.uploadDate,
        inLanguage: "tr-TR",
        isPartOf: { "@id": `${eventUrl}/#event` },
        publisher: { "@id": notworkOrganizationId },
      })),
    ],
  };
}

/** What search engines show for an event on sale: date, place and ticket prices, from the page's own data. */
export function ticketPageStructuredData(
  config: EventProductConfig,
  path: string,
  description: string,
) {
  const event = calendarEvent(path);
  if (!event || !isUpcoming(event.startsAt)) return undefined;
  const prices = config.tickets.map((ticket) => ticket.price);
  return createEventStructuredData({
    name: event.title,
    description,
    path,
    startDate: event.startsAt,
    endDate: event.endsAt,
    venueName: config.venue,
    addressLocality: config.city,
    addressRegion: config.city,
    images: config.gallery.filter((item) => item.mediaType !== "video").map((item) => item.src),
    ticketUrl: config.ticketUrl || `${siteUrl}${path}`,
    lowPrice: Math.min(...prices),
    highPrice: Math.max(...prices),
    mapUrl: config.venueUrl,
  });
}

/** The path search results show above the title, such as notwork › Etkinlikler › notwork sahne. */
export function breadcrumbStructuredData(trail: [name: string, path: string][]): StructuredData {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [["notwork", "/"] as const, ...trail].map(([name, path], index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${siteUrl}${path}`,
    })),
  };
}

/** Questions exactly as the page shows them. */
export function faqStructuredData(items: { q: string; a: string }[]): StructuredData {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

export function articleStructuredData({
  headline,
  description,
  path,
  image,
  published,
  updated,
}: {
  headline: string;
  description: string;
  path: string;
  image: string;
  published: string;
  updated: string;
}): StructuredData {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    description,
    mainEntityOfPage: `${siteUrl}${path}`,
    image: toAbsoluteUrl(image),
    datePublished: published,
    dateModified: updated,
    inLanguage: "tr-TR",
    author: { "@id": notworkOrganizationId },
    publisher: { "@id": notworkOrganizationId },
  };
}

export function serializeStructuredData(data: StructuredData) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function toAbsoluteUrl(value: string) {
  return value.startsWith("http") ? value : `${siteUrl}${value}`;
}
