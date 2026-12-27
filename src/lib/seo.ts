import {
  breadcrumbStructuredData,
  serializeStructuredData,
  type StructuredData,
} from "./structured-data";

const siteUrl = "https://notwork.me";
const defaultImage = `${siteUrl}/notwork-social.png`;
const defaultKeywords = [
  "notwork",
  "networking etkinlikleri",
  "İzmir networking",
  "Ankara networking",
  "Münih networking",
  "başarısızlık hikâyeleri",
];

type SeoOptions = {
  title: string;
  locale?: "tr_TR" | "de_DE";
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  /** Width and height of `image`; the default picture is 1080 × 1350. */
  imageSize?: [number, number];
  canonicalPath?: string;
  robots?: string;
  type?: "website" | "article";
  structuredData?: StructuredData;
  /** Pages above this one and the page itself, without the homepage. */
  breadcrumb?: [name: string, path: string][];
};

export function createSeo({
  title,
  locale = "tr_TR",
  description,
  path,
  keywords = [],
  image = defaultImage,
  imageAlt = locale === "de_DE"
    ? "Teilnehmende eines notwork Events"
    : "notwork networking etkinliğinden katılımcılar",
  imageSize = [1080, 1350],
  canonicalPath,
  robots = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
  type = "website",
  structuredData,
  breadcrumb,
}: SeoOptions) {
  const canonical = `${siteUrl}${canonicalPath ?? path}`;
  const keywordContent = [
    ...new Set([
      ...(locale === "tr_TR" ? defaultKeywords : ["notwork", "Networking", "Networking-Events"]),
      ...keywords,
    ]),
  ].join(", ");

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "keywords", content: keywordContent },
      { name: "robots", content: robots },
      { property: "og:site_name", content: "notwork" },
      { property: "og:locale", content: locale },
      { property: "og:type", content: type },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: canonical },
      { property: "og:image", content: image },
      { property: "og:image:width", content: String(imageSize[0]) },
      { property: "og:image:height", content: String(imageSize[1]) },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      { name: "twitter:image:alt", content: imageAlt },
    ],
    links: [{ rel: "canonical", href: canonical }],
    scripts: [structuredData, breadcrumb && breadcrumbStructuredData(breadcrumb)]
      .filter((data) => data !== undefined)
      .map((data) => ({
        type: "application/ld+json",
        children: serializeStructuredData(data),
      })),
  };
}

export function createNoIndexSeo({
  title,
  description,
  path,
  canonicalPath,
}: Pick<SeoOptions, "title" | "description" | "path" | "canonicalPath">) {
  return createSeo({
    title,
    description,
    path,
    canonicalPath,
    robots: "noindex, nofollow, noarchive",
  });
}
