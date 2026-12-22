import { englishPath, englishPaths, isEnglishPath } from "@/lib/english-site";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  type ComponentPropsWithoutRef,
  forwardRef,
  type MouseEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  CalendarDays,
  ChevronDown,
  CircleHelp,
  Handshake,
  Instagram,
  Menu,
  Mic,
  Radio,
  ShoppingBag,
  UsersRound,
  X,
  Youtube,
  type LucideIcon,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UpcomingCard } from "@/components/HomeAgenda";
import { splitSiteEvents } from "@/lib/site-events";
import { COOKIE_CONSENT_OPEN_EVENT } from "@/lib/cookie-consent";
import { withEventSelection } from "@/lib/event-registry";

type SiteNavVariant = "default" | "event" | "eventDark";

const mainLinks = ["/etkinlikler", "/networking", "/merch"] as const;
const moreLinks = ["/notwork-nedir", "/sunum-yukle", "/ntw", "/sponsor"] as const;
type SiteLink = (typeof mainLinks)[number] | (typeof moreLinks)[number];
const linkIcons: Record<SiteLink, LucideIcon> = {
  "/etkinlikler": CalendarDays,
  "/networking": UsersRound,
  "/merch": ShoppingBag,
  "/notwork-nedir": CircleHelp,
  "/sunum-yukle": Mic,
  "/ntw": Radio,
  "/sponsor": Handshake,
};
const linkLabels: Record<SiteLink, { tr: string; de: string; en: string }> = {
  "/etkinlikler": { tr: "Etkinlikler", de: "Events", en: "Events" },
  "/networking": { tr: "Networking", de: "Networking", en: "Networking" },
  "/merch": { tr: "Merch", de: "Merch", en: "Merch" },
  "/notwork-nedir": { tr: "notwork nedir", de: "Was ist notwork?", en: "About" },
  "/sunum-yukle": { tr: "Sahneye çık", de: "Vortrag halten", en: "Speak at an event" },
  "/ntw": { tr: "Etkinlik anı", de: "Event live", en: "Live event" },
  "/sponsor": { tr: "Sponsor", de: "Sponsoring", en: "Sponsor" },
};

const regionalPages: Record<string, string> = {
  "/notwork-nedir": "/de/ueber-notwork",
  "/etkinlikler": "/de/events",
  "/22-kasim": "/de/4-dezember",
  "/11-ekim": "/de/archiv/11-ekim-2026",
  "/17-eylul": "/de/archiv/17-eylul-2026",
  "/21agustos": "/de/archiv/21-agustos-2026",
  "/14temmuz": "/de/archiv/14-temmuz-2026",
  "/networking": "/de/networking",
  "/profil": "/de/profil",
  "/ntw": "/de/live",
  "/sunum-yukle": "/de/vortrag",
  "/sponsor": "/de/sponsor",
  "/merch": "/de/merch",
  "/duyurular": "/de/mitteilungen",
  "/dokumantasyon": "/de/dokumentation",
  "/kvkk": "/de/datenschutz",
  "/acik-riza": "/de/einwilligung",
  "/cerez-politikasi": "/de/cookies",
};

export function regionalPath(path: string, german: boolean) {
  return german ? (regionalPages[path] ?? "/de") : path;
}

export function RegionSwitch({
  german = false,
  className = "",
}: {
  german?: boolean;
  className?: string;
}) {
  const { pathname, searchStr } = useLocation();
  const navigate = useNavigate();
  const [pendingRegion, setPendingRegion] = useState<"de" | "tr" | "en">();
  const transitionTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(transitionTimer.current), []);

  function changeRegion(
    event: MouseEvent<HTMLAnchorElement>,
    region: "de" | "tr" | "en",
    to: string,
    search?: { mode: string },
  ) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      region === (english ? "en" : german ? "de" : "tr") ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    event.preventDefault();
    window.clearTimeout(transitionTimer.current);
    setPendingRegion(region);
    transitionTimer.current = window.setTimeout(() => {
      void navigate({ to, search }).finally(() => setPendingRegion(undefined));
    }, 155);
  }

  const english = isEnglishPath(pathname);
  const source =
    Object.keys(regionalPages).find((key) => regionalPages[key] === pathname) ??
    Object.keys(englishPaths).find((key) => englishPaths[key] === pathname) ??
    (pathname.startsWith("/de/u/") || pathname.startsWith("/en/u/") ? pathname.slice(3) : pathname);
  const registration =
    pathname === "/de/registrieren" ||
    pathname === "/en/register" ||
    (pathname === "/profil" && new URLSearchParams(searchStr).get("mode") === "register");
  const turkeySearch = registration ? { mode: "register" } : undefined;
  const inGermany = pathname === "/de" || pathname.startsWith("/de/");
  const germany = registration
    ? "/de/registrieren"
    : (regionalPages[source] ?? (source.startsWith("/u/") ? `/de${source}` : "/de"));
  const turkey = registration
    ? "/profil"
    : source === "/de/4-dezember"
      ? "/22-kasim"
      : source.startsWith("/de") || source.startsWith("/en")
        ? "/"
        : source;
  const englishTarget = inGermany
    ? pathname.includes("12-aralik")
      ? "/de/en/12-december"
      : "/de/en"
    : registration
      ? "/en/register"
      : englishPath(source);
  if (inGermany)
    return (
      <nav aria-label="Ülke ve dil" className="flex items-center gap-2 text-xs">
        <Link to="/" title="Türkiye">
          Türkiye
        </Link>
        <Link to="/de" title="Almanya">
          Almanya
        </Link>
        <Link
          to={
            pathname.includes("12-")
              ? "/de/12-aralik"
              : pathname.includes("events")
                ? "/de/events"
                : "/de"
          }
          className={!english ? "font-black underline" : ""}
        >
          TR
        </Link>
        <Link
          to={
            pathname.includes("12-")
              ? "/de/en/12-december"
              : pathname.includes("events")
                ? "/de/en/events"
                : "/de/en"
          }
          className={english ? "font-black underline" : ""}
        >
          EN
        </Link>
      </nav>
    );
  return (
    <nav
      className={`site-region-toggle ${className}`}
      data-region={pendingRegion ?? (english ? "en" : german ? "de" : "tr")}
      aria-label={english ? "Country / region" : german ? "Land / Region" : "Ülke / bölge"}
    >
      <span className="site-region-thumb" aria-hidden="true" />
      <Link
        to={turkey}
        search={turkeySearch}
        lang="tr"
        aria-label="Türkiye"
        title="Türkiye · Türkçe"
        activeOptions={{ exact: true }}
        aria-current={german || english ? undefined : "true"}
        onClick={(event) => changeRegion(event, "tr", turkey, turkeySearch)}
      >
        TR
      </Link>
      <Link
        to={germany}
        lang="de"
        aria-label="Deutschland"
        title="Deutschland · Deutsch"
        activeOptions={{ exact: true }}
        aria-current={german ? "true" : undefined}
        onClick={(event) => changeRegion(event, "de", germany)}
      >
        DE
      </Link>
      <Link
        to={englishTarget}
        lang="en"
        aria-label="International English"
        title="International · English"
        activeOptions={{ exact: true }}
        aria-current={english ? "true" : undefined}
        onClick={(event) => changeRegion(event, "en", englishTarget)}
      >
        EN
      </Link>
    </nav>
  );
}

export function SiteNav({
  variant = "default",
  german = false,
}: {
  variant?: SiteNavVariant;
  german?: boolean;
}) {
  const { pathname } = useLocation();
  if (variant !== "default") return <EventSiteNav variant={variant} />;
  const language = isEnglishPath(pathname) ? "en" : german ? "de" : "tr";
  return (
    <header className="site-bar">
      <BrandLink german={german} />
      <nav
        className="site-bar-links"
        aria-label={language === "en" ? "Main navigation" : german ? "Hauptmenü" : "Ana menü"}
      >
        {mainLinks.map((to) => (
          <SiteBarLink key={to} to={to} german={german} />
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger className="site-bar-more">
            {language === "en" ? "More" : german ? "Mehr" : "Daha fazla"}{" "}
            <ChevronDown size={16} aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" sideOffset={12} className="site-bar-dropdown">
            {moreLinks.map((to) => (
              <DropdownMenuItem key={to} asChild>
                <SiteBarLink to={to} german={german} withIcon />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
      <RegionSwitch german={german} className="site-bar-region" />
      <MobileSiteMenu german={german} />
    </header>
  );
}

function useSiteLink(to: SiteLink, german: boolean) {
  const { pathname } = useLocation();
  const english = isEnglishPath(pathname);
  const target =
    pathname.startsWith("/de") && to === "/etkinlikler"
      ? english
        ? "/de/en/events"
        : "/de/events"
      : english
        ? englishPath(to)
        : regionalPath(to, german);
  return {
    target,
    active: pathname === target,
    label: linkLabels[to][english ? "en" : german ? "de" : "tr"],
  };
}

const SiteBarLink = forwardRef<
  HTMLAnchorElement,
  { to: SiteLink; german: boolean; withIcon?: boolean } & Omit<ComponentPropsWithoutRef<"a">, "href">
>(function SiteBarLink({ to, german, withIcon, ...props }, ref) {
  const { target, active, label } = useSiteLink(to, german);
  const Icon = linkIcons[to];
  return (
    <Link ref={ref} {...props} to={target} aria-current={active ? "page" : undefined}>
      {withIcon && (
        <span className="site-link-icon" aria-hidden="true">
          <Icon />
        </span>
      )}
      {label}
    </Link>
  );
});

function BrandLink({
  className = "",
  german = false,
  onClick,
}: {
  className?: string;
  german?: boolean;
  onClick?: () => void;
}) {
  const english = isEnglishPath(useLocation().pathname);
  return (
    <Link
      to={english ? "/en" : german ? "/de" : "/"}
      className={`notwork-logo-link ${className}`}
      onClick={onClick}
      aria-label={english ? "notwork home" : german ? "notwork Startseite" : "notwork ana sayfa"}
    >
      <span className="site-wordmark">notwork</span>
    </Link>
  );
}

/** Phone menu: a full-screen sheet with large links. */
function MobileSiteMenu({ german = false }: { german?: boolean } = {}) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const english = isEnglishPath(pathname);
  const close = () => setOpen(false);
  const next = open ? splitSiteEvents().upcoming[0] : undefined;
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className="site-menu-button"
        aria-label={english ? "Open menu" : german ? "Menü öffnen" : "Menüyü aç"}
      >
        <Menu size={26} strokeWidth={1.8} aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Content className="site-menu" aria-describedby={undefined}>
          <div className="site-menu-top">
            <Dialog.Title className="sr-only">{english ? "Menu" : "Menü"}</Dialog.Title>
            <BrandLink german={german} onClick={close} />
            <Dialog.Close
              className="site-menu-button"
              aria-label={english ? "Close menu" : german ? "Menü schließen" : "Menüyü kapat"}
            >
              <X size={26} strokeWidth={1.8} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <nav
            className="site-menu-main"
            aria-label={english ? "Pages" : german ? "Seiten" : "Sayfalar"}
          >
            {mainLinks.map((to) => (
              <SiteBarLink key={to} to={to} german={german} withIcon onClick={close} />
            ))}
          </nav>
          <nav
            className="site-menu-more"
            aria-label={english ? "More pages" : german ? "Weitere Seiten" : "Diğer sayfalar"}
          >
            {moreLinks.map((to) => (
              <SiteBarLink key={to} to={to} german={german} withIcon onClick={close} />
            ))}
          </nav>
          {next && (
            <div className="site-menu-next">
              <h2>{english ? "Next event" : german ? "Nächstes Event" : "Sıradaki etkinlik"}</h2>
              <ul onClick={close}>
                <UpcomingCard event={next} language={english ? "en" : german ? "de" : "tr"} />
              </ul>
            </div>
          )}
          <div className="site-menu-foot">
            <div className="ui-actions">
              <a
                className="ui-button"
                href="https://chat.whatsapp.com/G096ufx4BgxLbqPfTnF0EE"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp İzmir
              </a>
              <a
                className="ui-button ui-button-quiet"
                href="https://chat.whatsapp.com/CT7X148PDrXLOvcU6BDgVD"
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp Ankara
              </a>
            </div>
            <RegionSwitch german={german} />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function EventSiteNav({ variant }: { variant: Exclude<SiteNavVariant, "default"> }) {
  const location = useLocation();
  const eventSearch = new URLSearchParams(location.searchStr);
  const eventSelection = eventSearch.get("eventId")
    ? { eventId: eventSearch.get("eventId") || "" }
    : eventSearch.get("eventSlug")
      ? { eventSlug: eventSearch.get("eventSlug") || "" }
      : { event: eventSearch.get("event") || "" };
  const dark = variant === "eventDark";
  const headerClass = dark
    ? "sticky top-0 z-40 border-b border-white/10 bg-[#071112]/72 text-white shadow-[0_12px_50px_rgba(0,0,0,0.25)] backdrop-blur-xl"
    : "sticky top-0 z-40 border-b border-primary/20 bg-background/78 text-foreground shadow-[0_12px_50px_rgba(113,204,210,0.12)] backdrop-blur-xl";
  const passiveClass = dark
    ? "rounded-full px-3 py-2 text-xs font-black text-white/42"
    : "rounded-full px-3 py-2 text-xs font-black text-foreground/42";
  const currentClass = dark
    ? "rounded-full bg-[#8ee4e8] px-4 py-2 text-xs font-black text-[#071112] shadow-[0_0_22px_rgba(142,228,232,0.28)]"
    : "rounded-full bg-primary px-4 py-2 text-xs font-black text-primary-foreground shadow-[0_0_22px_rgba(113,204,210,0.2)]";
  const linksHref = withEventSelection("/linkler", eventSelection);
  const currentApp = location.pathname.includes("wordcloud")
    ? "ntw.wordcloud"
    : location.pathname.includes("eslesme")
      ? "notwork match"
      : location.pathname.includes("five")
        ? "ntw.five"
        : location.pathname.includes("etkinlik-degerlendirme")
          ? "Yorum"
          : null;
  const tabs = [
    { label: "Linkler", active: location.pathname === "/linkler" },
    ...(currentApp ? [{ label: currentApp, active: true }] : []),
  ];

  return (
    <header className={headerClass}>
      <div className="mx-auto hidden h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:flex">
        <Link to={linksHref} className="flex min-w-0 items-center gap-2">
          <img
            src="/brand/notwork-logo.png"
            alt="notwork"
            className="notwork-logo event-site-logo"
          />
          <span className="min-w-0">
            <span
              className={
                dark
                  ? "block truncate text-[10px] font-bold text-white/45"
                  : "block truncate text-[10px] font-bold text-foreground/45"
              }
            >
              etkinlik girişi
            </span>
          </span>
        </Link>

        <nav
          aria-label="Etkinlik içindeki konumun"
          className="flex items-center gap-1 overflow-x-auto rounded-full border border-current/10 bg-current/[0.03] p-1"
        >
          {tabs.map((tab) => (
            <span
              key={tab.label}
              aria-current={tab.active ? "page" : undefined}
              className={tab.active ? currentClass : passiveClass}
            >
              {tab.label}
            </span>
          ))}
        </nav>
      </div>
      <div className="mx-auto grid h-16 grid-cols-[72px_1fr_72px] items-center px-3 sm:hidden">
        <MobileSiteMenu />
        <Link
          to={linksHref}
          className="notwork-logo-link justify-self-center"
          aria-label="Etkinlik linklerine dön"
        >
          <img
            src="/brand/notwork-logo.png"
            alt="notwork"
            className="notwork-logo mobile-site-logo"
          />
        </Link>
      </div>
    </header>
  );
}

export function SiteFooter({ german = false }: { german?: boolean } = {}) {
  const english = isEnglishPath(useLocation().pathname);
  return (
    <footer className="simple-footer">
      <div className="simple-footer-top">
        <Link
          to={english ? "/en" : german ? "/de" : "/"}
          className="notwork-logo-link"
          aria-label={
            english ? "notwork home" : german ? "notwork Startseite" : "notwork ana sayfa"
          }
        >
          <img
            src="/brand/notwork-logo.png"
            alt="notwork"
            className="notwork-logo footer-site-logo"
          />
        </Link>
        <div className="flex items-center gap-5">
          <a
            href="https://www.instagram.com/notwork.ntw/"
            target="_blank"
            rel="noreferrer"
            aria-label="notwork Instagram"
          >
            <Instagram size={18} />
          </a>
          <a
            href="https://www.youtube.com/@notwork-izmir"
            target="_blank"
            rel="noreferrer"
            aria-label="notwork YouTube"
          >
            <Youtube size={19} />
          </a>
          <a href="mailto:berk@notwork.me" className="text-xs">
            {english ? "Contact ↗" : german ? "Kontakt ↗" : "İletişim ↗"}
          </a>
        </div>
      </div>
      <div className="simple-footer-bottom">
        <span>© {new Date().getFullYear()} notwork</span>
        <Link to={english ? englishPath("/duyurular") : regionalPath("/duyurular", german)}>
          {english ? "Announcements" : german ? "Mitteilungen" : "Duyurular"}
        </Link>
        <Link to={english ? englishPath("/dokumantasyon") : regionalPath("/dokumantasyon", german)}>
          {english ? "Documentation" : german ? "Dokumentation" : "Dokümantasyon"}
        </Link>
        <details>
          <summary>
            {english
              ? "Privacy and preferences"
              : german
                ? "Datenschutz und Einstellungen"
                : "Gizlilik ve tercihler"}
          </summary>
          <div className="footer-legal">
            <Link to={english ? englishPath("/kvkk") : regionalPath("/kvkk", german)}>
              {english ? "Privacy" : german ? "Datenschutz" : "KVKK"}
            </Link>
            <Link to={english ? englishPath("/acik-riza") : regionalPath("/acik-riza", german)}>
              {english ? "Consent" : german ? "Einwilligung" : "Açık rıza"}
            </Link>
            <Link
              to={
                english
                  ? englishPath("/cerez-politikasi")
                  : regionalPath("/cerez-politikasi", german)
              }
            >
              {english ? "Cookie policy" : german ? "Cookie-Richtlinie" : "Çerez politikası"}
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event(COOKIE_CONSENT_OPEN_EVENT))}
            >
              {english
                ? "Cookie preferences"
                : german
                  ? "Cookie-Einstellungen"
                  : "Çerez tercihleri"}
            </button>
          </div>
        </details>
      </div>
    </footer>
  );
}
