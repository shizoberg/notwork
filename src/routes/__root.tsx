import { isAdminPath } from "@/lib/admin-path";
import { isKulisPath } from "@/lib/kulis";
import { selectEvent } from "@/lib/select-event";
import { decemberExperiences } from "@/lib/experience-events";
import { isEnglishPath, isGermanPath } from "@/lib/english-site";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Asset,
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  useTags,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import glassCss from "../glass.css?url";
import { EventExperienceShell, isEventAppPath } from "../components/EventExperienceShell";
import { AnalyticsTracker } from "../components/AnalyticsTracker";
import { CookieConsent } from "../components/CookieConsent";
import { OpenAIAdsPixelTracker } from "../components/OpenAIAdsPixelTracker";
import { MetaPixelTracker } from "../components/MetaPixelTracker";
import { WrappedInvite } from "../components/WrappedInvite";
import { WhatsAppChannelCta } from "../components/WhatsAppChannelCta";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { notworkSiteStructuredData, serializeStructuredData } from "../lib/structured-data";

const statusCopy = {
  tr: {
    missing: "Sayfa bulunamadı",
    missingText: "Aradığın sayfa kaldırılmış veya taşınmış olabilir.",
    failed: "Sayfa açılamadı",
    failedText: "Bizden kaynaklanan bir sorun oldu. Tekrar dene veya ana sayfaya dön.",
    retry: "Tekrar dene",
    home: "Ana sayfaya dön",
  },
  en: {
    missing: "Page not found",
    missingText: "The page you're looking for doesn't exist or has been moved.",
    failed: "This page didn't load",
    failedText: "Something went wrong on our end. You can try refreshing or head back home.",
    retry: "Try again",
    home: "Go home",
  },
  de: {
    missing: "Seite nicht gefunden",
    missingText: "Diese Seite gibt es nicht mehr oder sie wurde verschoben.",
    failed: "Die Seite konnte nicht geladen werden",
    failedText: "Bei uns ist etwas schiefgelaufen. Versuche es erneut oder geh zur Startseite.",
    retry: "Erneut versuchen",
    home: "Zur Startseite",
  },
};

function useStatusCopy() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return statusCopy[isEnglishPath(pathname) ? "en" : isGermanPath(pathname) ? "de" : "tr"];
}

function NotFoundComponent() {
  const copy = useStatusCopy();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{copy.missing}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {copy.missingText}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {copy.home}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const copy = useStatusCopy();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {copy.failed}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {copy.failedText}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {copy.retry}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {copy.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ match }) => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: match.globalNotFound
          ? "Sayfa bulunamadı | notwork"
          : "notwork | Network Club ve Başarısızlık Hikâyeleri",
      },
      {
        name: "description",
        content:
          "notwork; İzmir, Ankara ve Münih’te başarısızlık hikâyelerinin anlatıldığı networking etkinlikleri düzenleyen bir network club.",
      },
      {
        name: "keywords",
        content:
          "notwork, notwork İzmir, notwork.me, İzmir network club, İzmir networking, İzmir networking event, başarısızlık hikâyeleri, girişimcilik İzmir",
      },
      { name: "robots", content: "index, follow, max-image-preview:large" },
      { name: "theme-color", content: "#8fcbd0" },
      { property: "og:site_name", content: "notwork" },
      { property: "og:url", content: "https://notwork.me/" },
      { property: "og:locale", content: "tr_TR" },
      { property: "og:type", content: "website" },
      { property: "og:title", content: "notwork | Network Club ve Başarısızlık Hikâyeleri" },
      {
        property: "og:description",
        content:
          "Başarısızlık hikâyelerini dinle, çıkarılan dersleri keşfet ve doğru insanlarla bağlantı kur.",
      },
      { property: "og:image", content: "https://notwork.me/notwork-social.png" },
      { property: "og:image:width", content: "1080" },
      { property: "og:image:height", content: "1350" },
      { property: "og:image:alt", content: "notwork network club" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://notwork.me/notwork-social.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: glassCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: serializeStructuredData(notworkSiteStructuredData),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

/**
 * HeadContent with one difference: scripts wait for the styles and the first photo. The page is
 * already readable without them, and at equal priority they delay its first paint on phones.
 */
function PageHead() {
  return useTags().map((tag) => {
    const script = tag.tag === "link" && tag.attrs?.rel === "modulepreload";
    return (
      <Asset
        {...tag}
        {...(script && { attrs: { ...tag.attrs, fetchPriority: "low" } })}
        key={`tsr-meta-${JSON.stringify(tag)}`}
      />
    );
  });
}

function RootShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  return (
    <html lang={isEnglishPath(pathname) ? "en" : isGermanPath(pathname) ? "de" : "tr"}>
      <head>
        {import.meta.env.DEV ? <HeadContent /> : <PageHead />}
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const german = isGermanPath(pathname);
  const hideWhatsAppChannel = isEventExperiencePath(pathname);
  const adminPage = isAdminPath(pathname);
  const publicPage = !pathname.startsWith("/admin") && pathname !== "/on-basvuru-admin";
  const eventApp = isEventAppPath(pathname);
  const standaloneExperience = decemberExperiences.some(({ path, admin, stage, results, five, tables }) =>
    [path, admin, stage, results, five, tables].includes(pathname.replace(/\/$/, "")),
  );
  const demo =
    standaloneExperience ||
    pathname.replace(/\/$/, "") === selectEvent.path ||
    pathname === "/demo" ||
    pathname === "/demo2" ||
    pathname.startsWith("/demo-") ||
    pathname === "/nodes" ||
    pathname.startsWith("/launch-space") ||
    pathname.startsWith("/notwork-etkinlik") ||
    pathname.startsWith("/notwork-sahne") ||
    isKulisPath(pathname) ||
    pathname === "/adminnotwork" ||
    pathname === "/adminlaunch" ||
    pathname === "/adminalaunch";

  return (
    <QueryClientProvider client={queryClient}>
      {/* Admin pages show people's records: no analytics, ad pixels or consent banner there. */}
      {!adminPage && (
        <>
          <AnalyticsTracker />
          <MetaPixelTracker />
          <OpenAIAdsPixelTracker />
        </>
      )}
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <div className={publicPage ? (demo ? "glass-site demo-site" : "glass-site") : undefined}>
        {eventApp ? (
          <EventExperienceShell>
            <Outlet />
          </EventExperienceShell>
        ) : (
          <Outlet />
        )}
        {!hideWhatsAppChannel && publicPage && !demo && <WhatsAppChannelCta german={german} english={isEnglishPath(pathname)} />}
      </div>
      <WrappedInvite pathname={pathname} />
      {!adminPage && !isKulisPath(pathname) && <CookieConsent german={german} english={isEnglishPath(pathname)} />}
    </QueryClientProvider>
  );
}

function isEventExperiencePath(pathname: string) {
  if (pathname.startsWith("/notwork-etkinlik") || pathname.startsWith("/notwork-sahne")) return true;
  return (
    pathname === "/etkinlikler" ||
    pathname === "/17-eylul" ||
    pathname === "/9-ekim" ||
    pathname === "/11-ekim" ||
    pathname === "/22-kasim" ||
    pathname === "/10-aralik" ||
    pathname === "/14temmuz" ||
    pathname === "/21agustos" ||
    pathname.startsWith("/21-agustos") ||
    pathname === "/linkler" ||
    pathname.startsWith("/wrapped") ||
    pathname === "/match-lab" ||
    pathname === "/five" ||
    pathname.startsWith("/five/") ||
    pathname === "/etkinlik-degerlendirme"
  );
}
