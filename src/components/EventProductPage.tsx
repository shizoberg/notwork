import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ExternalLink,
  Gift,
  MapPin,
  Sparkles,
  Ticket,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { EventMatchFeel } from "@/components/EventMatchFeel";
import { EventAppDemo, TicketAppTeaser } from "@/components/EventAppDemo";
import { EventLocation } from "@/components/EventTicketExtras";
import { SiteFooter, SiteNav } from "@/components/SiteNav";

export type EventGalleryImage = {
  src: string;
  alt: string;
  label: string;
  position?: string;
  mediaType?: "image" | "video";
  poster?: string;
  title?: string;
  subtitle?: string;
  autoPlay?: boolean;
  muted?: boolean;
  loop?: boolean;
  controls?: boolean;
  hideCaption?: boolean;
  hideSubtitle?: boolean;
};

export type EventTicketOption = {
  id: string;
  name: string;
  note: string;
  price: number;
  badge?: string;
};

export type EventFlowStep = {
  time?: string;
  duration: string;
  product: string;
  title: string;
  description: string;
  icon: LucideIcon;
  accent: string;
  highlights?: string[];
};

export type EventProductConfig = {
  currency?: "TRY" | "EUR";
  country?: "TR" | "DE";
  english?: boolean;
  german?: boolean;
  comingSoon?: boolean;
  application?: { url?: string; notice: string };
  /** Announced, but place and tickets are not known yet. */
  waitlist?: { url: string; label: string; heading: string };
  trackingId: string;
  trackingName: string;
  eventLabel: string;
  imageTitle: string;
  imageSubtitle: string;
  titleLines: string[];
  titleSubtitle?: string;
  description: string;
  descriptionContent?: ReactNode;
  date: string;
  day: string;
  time: string;
  timeDetail: string;
  venue: string;
  venueUrl?: string;
  venueAddress?: string;
  /** Set while only the city is known; the map then shows the city. */
  venuePending?: boolean;
  city: string;
  experienceLabel: string;
  experienceDetail: string;
  capacityLabel?: string;
  gallery: EventGalleryImage[];
  tickets: EventTicketOption[];
  ticketGift?: string;
  ticketUrl?: string;
  flowEyebrow: string;
  flowTitleLines: string[];
  flowDescription: string;
  flow: EventFlowStep[];
  flowLayoutClass?: string;
  communityEyebrow?: string;
  communityTitle?: string;
  communityDescription?: string;
  communityGallery: string[];
};

export function EventProductPage({ config }: { config: EventProductConfig }) {
  const [activeImage, setActiveImage] = useState(0);
  const [selectedTicket, setSelectedTicket] = useState(config.tickets[0]?.id || "");
  const [ticketRedirectNotice, setTicketRedirectNotice] = useState(false);
  const [primaryTicketVisible, setPrimaryTicketVisible] = useState(false);
  const selectedOption =
    config.tickets.find((option) => option.id === selectedTicket) || config.tickets[0] ||
    (config.application || config.waitlist
      ? { id: "application", name: "Katılım başvurusu", note: "", price: 0 }
      : undefined);

  const moveGallery = (direction: number) => {
    setActiveImage(
      (current) => (current + direction + config.gallery.length) % config.gallery.length,
    );
  };

  const showTicketRedirectNotice = () => {
    setTicketRedirectNotice(true);
    window.setTimeout(() => setTicketRedirectNotice(false), 3500);
  };

  useEffect(() => {
    const primaryTicket = document.getElementById("primary-ticket-cta");
    if (!primaryTicket || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setPrimaryTicketVisible(entry.isIntersecting),
      { rootMargin: "0px 0px -135px 0px", threshold: 0.5 },
    );
    observer.observe(primaryTicket);
    return () => observer.disconnect();
  }, []);

  if (!selectedOption) return null;

  return (
    <div className="event-page min-h-screen text-foreground">
      <SiteNav german={config.german} />
      <main>
        <section className="relative overflow-hidden border-b border-border/60">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(143,203,208,0.32),transparent_32%),radial-gradient(circle_at_90%_12%,rgba(255,171,207,0.24),transparent_27%),linear-gradient(180deg,#f8fbfa_0%,#eef6f5_100%)]" />
          <div className="relative mx-auto max-w-7xl px-3 pb-4 pt-2 sm:px-6 sm:py-8 lg:px-8">
            <div className="grid grid-cols-1 items-start gap-4 sm:gap-7 lg:grid-cols-[minmax(0,1.2fr)_minmax(360px,0.8fr)] lg:gap-10">
              <EventGallery
                german={config.german}
                english={config.english}
                gallery={config.gallery}
                imageTitle={config.imageTitle}
                imageSubtitle={config.imageSubtitle}
                activeImage={activeImage}
                onSelect={setActiveImage}
                onMove={moveGallery}
              />
              <PurchasePanel
                config={config}
                selectedTicket={selectedTicket}
                selectedOption={selectedOption}
                onTicketChange={setSelectedTicket}
                onTicketRedirect={showTicketRedirectNotice}
              />
            </div>
          </div>
        </section>

        {config.flow.length > 0 && <EventFlow config={config} />}
        {!config.english && !config.german && (
          <>
            <EventAppDemo />
            <EventMatchFeel />
          </>
        )}
        <EventLocation
          query={config.venuePending ? config.city : [config.venue, config.venueAddress || config.city].filter(Boolean).join(" ")}
          title={config.venuePending ? config.city : config.venue}
          address={config.venueAddress || config.city}
          known={!config.venuePending}
          english={config.english}
        />
        <CommunitySection config={config} />
      </main>
      {ticketRedirectNotice ? (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full border border-white/20 bg-[#071416]/95 px-4 py-2.5 text-center text-xs font-black text-white shadow-[0_18px_55px_rgba(5,22,24,0.34)] backdrop-blur-xl sm:bottom-24 sm:px-5 sm:text-sm"
        >
          {config.english ? "Opening the ticket provider." : "Anlaşmalı bilet sayfamıza yönlendiriliyorsunuz."}
        </div>
      ) : null}
      {!primaryTicketVisible ? (
        <FloatingTicketCta
          config={config}
          selectedOption={selectedOption}
          onTicketRedirect={showTicketRedirectNotice}
        />
      ) : null}
      <SiteFooter german={config.german} />
    </div>
  );
}

function EventGallery({
  german = false,
  english = false,
  gallery,
  imageTitle,
  imageSubtitle,
  activeImage,
  onSelect,
  onMove,
}: {
  english?: boolean;
  german?: boolean;
  gallery: EventGalleryImage[];
  imageTitle: string;
  imageSubtitle: string;
  activeImage: number;
  onSelect: (index: number) => void;
  onMove: (direction: number) => void;
}) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const image = gallery[activeImage];
  if (!image) return null;

  return (
    <div className="min-w-0">
      <div
        className="ep-gallery relative overflow-hidden rounded-[1.55rem] border border-white/80 bg-[#0a1618] shadow-[0_22px_64px_rgba(15,45,50,0.16)] sm:rounded-[2.5rem] sm:shadow-[0_30px_90px_rgba(15,45,50,0.18)]"
        style={{ touchAction: "pan-y pinch-zoom" }}
        onTouchStart={(event) => {
          const target = event.target as HTMLElement;
          if (event.touches.length !== 1 || target.closest("button, video[controls]")) {
            touchStart.current = null;
            return;
          }
          const touch = event.touches[0];
          touchStart.current = { x: touch.clientX, y: touch.clientY };
        }}
        onTouchEnd={(event) => {
          const start = touchStart.current;
          touchStart.current = null;
          if (!start || !event.changedTouches[0]) return;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - start.x;
          const dy = touch.clientY - start.y;
          if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.3) onMove(dx < 0 ? 1 : -1);
        }}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
      >
        <div className="aspect-[4/5] max-h-[760px] w-full sm:aspect-[5/6] lg:aspect-[4/5]">
          {image.mediaType === "video" ? (
            <video
              key={image.src}
              src={image.src}
              poster={image.poster}
              aria-label={image.alt}
              autoPlay={image.autoPlay ?? true}
              muted={image.muted ?? true}
              loop={image.loop ?? true}
              controls={image.controls}
              playsInline
              preload="metadata"
              className="h-full w-full object-cover animate-in fade-in duration-300"
              style={{ objectPosition: image.position }}
            />
          ) : (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              className="h-full w-full object-cover animate-in fade-in duration-300"
              style={{ objectPosition: image.position }}
            />
          )}
        </div>
        <div
          className={`pointer-events-none absolute inset-0 ${
            image.hideCaption ? "" : "bg-gradient-to-t from-[#071416]/75 via-transparent to-black/5"
          }`}
        />
        <div
          className={`absolute left-3 flex items-end justify-between gap-3 sm:left-7 sm:gap-4 ${
            image.hideCaption
              ? "bottom-3 right-auto sm:bottom-7"
              : image.controls
                ? "bottom-14 right-3 sm:bottom-16 sm:right-7"
                : "bottom-3 right-3 sm:bottom-7 sm:right-7"
          }`}
        >
          {!image.hideCaption ? (
            <div className="text-white">
              <div className="font-brand text-3xl sm:text-6xl">{image.title || imageTitle}</div>
              {!image.hideSubtitle ? (
                <div className="mt-0.5 text-[9px] font-black uppercase tracking-[0.18em] text-white/70 sm:mt-1 sm:text-xs sm:tracking-[0.22em]">
                  {image.subtitle || imageSubtitle}
                </div>
              ) : null}
            </div>
          ) : null}
          <div className="flex gap-2">
            <GalleryButton
              label={english ? "Previous image" : german ? "Vorheriges Bild" : "Önceki görsel"}
              onClick={() => onMove(-1)}
            >
              <ArrowLeft size={18} />
            </GalleryButton>
            <GalleryButton
              label={english ? "Next image" : german ? "Nächstes Bild" : "Sonraki görsel"}
              onClick={() => onMove(1)}
            >
              <ArrowRight size={18} />
            </GalleryButton>
          </div>
        </div>
      </div>

      <div className="ep-thumbs mt-2 flex snap-x gap-1.5 overflow-x-auto pb-1 sm:mt-3 sm:gap-3">
        {gallery.map((item, index) => (
          <button
            key={item.src}
            type="button"
            onClick={() => onSelect(index)}
            aria-label={`${english ? "Open image" : german ? "Bild öffnen" : "Etkinlik görselini aç"} ${index + 1}`}
            className={`relative aspect-[5/4] w-[22%] min-w-[4.25rem] flex-none snap-start overflow-hidden rounded-xl border-2 transition sm:aspect-[4/5] sm:w-24 sm:rounded-3xl ${
              activeImage === index
                ? "border-primary shadow-[0_10px_30px_rgba(77,175,184,0.24)]"
                : "border-transparent opacity-65 hover:opacity-100"
            }`}
          >
            <img
              src={item.poster || item.src}
              alt=""
              className="h-full w-full object-cover"
              style={{ objectPosition: item.position }}
            />
            <span className="absolute bottom-1 left-1 rounded-full bg-black/45 px-1.5 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-white backdrop-blur sm:bottom-2 sm:left-2 sm:px-2 sm:py-1 sm:text-[9px] sm:tracking-[0.14em]">
              {String(index + 1).padStart(2, "0")}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function GalleryButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/30 text-white backdrop-blur transition hover:bg-white hover:text-ink sm:h-11 sm:w-11"
    >
      {children}
    </button>
  );
}

function PurchasePanel({
  config,
  selectedTicket,
  selectedOption,
  onTicketChange,
  onTicketRedirect,
}: {
  config: EventProductConfig;
  selectedTicket: string;
  selectedOption: EventTicketOption;
  onTicketChange: (id: string) => void;
  onTicketRedirect: () => void;
}) {
  return (
    <aside className="min-w-0 lg:sticky lg:top-24">
      <div className="ep-panel rounded-[1.55rem] border border-white/90 bg-white/85 p-4 shadow-[0_20px_60px_rgba(15,45,50,0.1)] backdrop-blur-xl sm:rounded-[2rem] sm:p-7 sm:shadow-[0_25px_80px_rgba(15,45,50,0.12)] lg:rounded-[2.5rem]">
        <div
          className="event-meta-line"
          aria-label={config.english ? "Event information" : config.german ? "Eventinformationen" : "Etkinlik bilgileri"}
        >
          <span>
            <CalendarDays size={14} aria-hidden="true" />
            {config.date} · {config.time}
          </span>
          {config.experienceLabel ? (
            <span>
              <Sparkles size={14} aria-hidden="true" />
              {config.experienceLabel}
            </span>
          ) : null}
          {config.venueUrl ? (
            <a href={config.venueUrl} target="_blank" rel="noreferrer">
              <MapPin size={14} aria-hidden="true" />
              {config.venue}{config.city ? ` · ${config.city}` : ""} ↗
            </a>
          ) : (
            <span>
              <MapPin size={14} aria-hidden="true" /> {config.venue}
              {config.city ? ` · ${config.city}` : ""}
            </span>
          )}
        </div>
        {config.venueAddress && (
          <p className="mb-3 text-sm leading-relaxed text-muted-foreground">{config.venueAddress}</p>
        )}
        <div className="flex flex-nowrap items-center gap-1.5 overflow-hidden">
          <span className="whitespace-nowrap rounded-full bg-foreground px-2 py-1 text-[8px] font-black uppercase tracking-[0.04em] text-background sm:px-2.5 sm:text-[9px] sm:tracking-[0.12em]">
            networking experience
          </span>
          <span className="whitespace-nowrap rounded-full bg-[#d8c6ff] px-2 py-1 text-[8px] font-black uppercase tracking-[0.04em] text-[#392263] sm:px-2.5 sm:text-[9px] sm:tracking-[0.12em]">
            {config.capacityLabel || "limited capacity"}
          </span>
        </div>

        <h1
          className={`mt-3 font-display font-black leading-[0.9] tracking-[-0.075em] sm:mt-5 ${
            config.titleLines.length === 1
              ? "whitespace-nowrap text-[clamp(1.95rem,8.8vw,2.7rem)] sm:text-[clamp(2.35rem,3vw,2.8rem)]"
              : "text-[2.4rem] sm:text-[clamp(3.1rem,7vw,5.4rem)]"
          }`}
        >
          {config.titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        {config.titleSubtitle ? (
          <p className="mt-0.5 text-sm font-light tracking-normal text-muted-foreground sm:mt-1 sm:text-base">
            {config.titleSubtitle}
          </p>
        ) : null}
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
          {config.descriptionContent || config.description}
        </p>

        <div id="biletler" className="mt-4 scroll-mt-24 sm:mt-7">
          <div className="flex items-end justify-between gap-3">
            <div>
              <div className="text-xs font-black uppercase tracking-[0.2em] text-primary-deep">
                {config.waitlist ? config.waitlist.heading : config.application ? "Başvuru ile katılım" : config.english ? "Ticket options" : config.german ? "Ticketoptionen" : "biletini seç"}
              </div>
            </div>
            <Ticket className="text-primary-deep" size={24} />
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:mt-4 sm:gap-2.5">
            {config.tickets.map((option) => {
              const selected = selectedTicket === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onTicketChange(option.id)}
                  aria-pressed={selected}
                  className={`ep-ticket relative flex min-h-16 w-full items-center gap-3 rounded-2xl border p-3 text-left transition sm:min-h-0 sm:p-4 ${
                    selected
                      ? "border-primary bg-primary/10 shadow-[0_12px_35px_rgba(77,175,184,0.14)]"
                      : "border-border bg-background hover:border-primary/45"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                      selected ? "border-primary bg-primary" : "border-border bg-white"
                    }`}
                  >
                    {selected ? <Check size={13} strokeWidth={3} /> : null}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-black">{option.name}</span>
                      {option.badge ? (
                        <span className="rounded-full bg-[#ffd1e5] px-2 py-0.5 text-[10px] font-black text-[#63233f]">
                          {option.badge}
                        </span>
                      ) : null}
                    </span>
                    {option.note ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {option.note}
                      </span>
                    ) : null}
                  </span>
                  <span className="ep-price shrink-0 text-lg font-black">{option.price.toFixed(config.currency === "EUR" ? 2 : 0)} {config.currency === "EUR" ? "€" : "TL"}</span>
                </button>
              );
            })}
          </div>

          {config.ticketGift ? (
            <div className="mt-3 flex items-center gap-2 text-xs font-bold text-[#765c24]">
              <Gift size={16} aria-hidden="true" /> {config.ticketGift}
            </div>
          ) : null}
        </div>

        <TicketButton
          config={config}
          selectedOption={selectedOption}
          onTicketRedirect={onTicketRedirect}
        />
        {!config.english && !config.german && <TicketAppTeaser />}
      </div>
    </aside>
  );
}

function TicketButton({
  config,
  selectedOption,
  onTicketRedirect,
}: {
  config: EventProductConfig;
  selectedOption: EventTicketOption;
  onTicketRedirect: () => void;
}) {
  if (config.waitlist)
    return (
      <a id="primary-ticket-cta" className="ep-buy" href={config.waitlist.url} target="_blank" rel="noopener noreferrer" data-analytics="click" data-analytics-label={`${config.date} haber al`}>
        {config.waitlist.label} <ArrowRight size={18} />
      </a>
    );
  if (config.application) {
    const style = "mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#173e4c] px-5 py-3 font-semibold text-white";
    return config.application.url ? <a id="primary-ticket-cta" href={config.application.url} target="_blank" rel="noreferrer" className={style} data-analytics="application_click">Katılım için başvur <ArrowRight size={18}/></a> :
      <details id="primary-ticket-cta" className="mt-4"><summary className={style + " cursor-pointer list-none"}>Katılım için başvur <ArrowRight size={18}/></summary><p className="mt-3 text-sm leading-relaxed text-muted-foreground" role="status">{config.application.notice}</p></details>;
  }
  if (config.ticketUrl) {
    return (
      <a
        id="primary-ticket-cta"
        href={config.ticketUrl}
        target="_blank"
        rel="noreferrer"
        data-analytics="ticket_click"
        data-analytics-label={`${config.date} ${selectedOption.name} bilet`}
        data-meta-event="TicketButtonClick"
        data-meta-event-type="custom"
        data-meta-content={`${config.trackingName} bileti`}
        data-meta-content-id={config.trackingId}
        data-meta-event-id={config.trackingId}
        data-meta-event-title={config.trackingName}
        data-meta-event-date={config.date}
        data-meta-button-location="purchase_panel"
        data-meta-ticket-option={selectedOption.id}
        data-meta-ticket-price={selectedOption.price}
        data-meta-currency={config.currency || "TRY"}
        data-meta-country={config.country || "TR"}
        onClick={onTicketRedirect}
        className="ep-buy mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-foreground px-5 py-4 text-base font-black text-background transition hover:-translate-y-0.5 hover:bg-primary-deep"
      >
        {config.english ? "Get tickets" : "Bileti al"} <ArrowRight size={18} />
      </a>
    );
  }

  return (
    <button
      id="primary-ticket-cta"
      type="button"
      disabled
      className="mt-5 flex min-h-14 w-full cursor-not-allowed items-center justify-center gap-2 rounded-2xl bg-foreground/85 px-5 py-4 text-base font-black text-background/80"
    >
      {config.comingSoon ? "Coming Soon" : "Bilet bağlantısı yakında"} <Sparkles size={18} />
    </button>
  );
}

function EventMeta({
  icon: Icon,
  label,
  detail,
  href,
}: {
  icon: LucideIcon;
  label: string;
  detail: string;
  href?: string;
}) {
  const content = (
    <>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary-deep sm:h-10 sm:w-10 sm:rounded-xl">
        <Icon size={16} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] font-black leading-tight sm:text-base">{label}</span>
        <span className="mt-0.5 hidden text-xs text-muted-foreground sm:block">{detail}</span>
      </span>
      {href ? <ExternalLink className="ml-auto shrink-0" size={16} aria-hidden="true" /> : null}
    </>
  );

  const className =
    "flex min-h-16 flex-col items-start gap-1.5 rounded-xl border border-border bg-background/70 p-2 sm:min-h-20 sm:flex-row sm:items-center sm:gap-3 sm:rounded-2xl sm:p-3.5";

  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={`${className} transition hover:border-primary hover:bg-primary/5`}
        aria-label={`${label} konumunu Google Maps'te aç`}
      >
        {content}
      </a>
    );
  }

  return <div className={className}>{content}</div>;
}

function EventFlow({ config }: { config: EventProductConfig }) {
  return (
    <section className="ep-flow border-b border-border/60 bg-[#071416] px-3 py-10 text-white sm:px-6 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <div className="text-xs font-black uppercase tracking-[0.24em] text-[#8fcbd0]">
              {config.flowEyebrow}
            </div>
            <h2 className="mt-3 max-w-3xl font-display text-3xl font-black leading-[0.9] tracking-[-0.055em] sm:mt-4 sm:text-6xl">
              {config.flowTitleLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </h2>
          </div>
          {config.flowDescription ? (
            <p className="max-w-md text-sm leading-relaxed text-white/55 sm:text-base">
              {config.flowDescription}
            </p>
          ) : null}
        </div>

        <div
          className={`relative -mx-3 mt-7 flex snap-x snap-mandatory gap-2.5 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:mt-10 lg:mx-0 lg:grid lg:overflow-visible lg:px-0 lg:pb-0 ${
            config.flowLayoutClass || "lg:grid-cols-3"
          }`}
        >
          <div className="absolute left-[10%] right-[10%] top-9 hidden h-px bg-gradient-to-r from-[#8fcbd0] via-[#d8c6ff] to-[#ffd1e5] lg:block" />
          {config.flow.map((item, index) => {
            const Icon = item.icon;
            return (
              <article
                key={`${index}-${item.product}`}
                className="ep-step relative w-[78vw] min-w-[78vw] snap-start overflow-hidden rounded-[1.5rem] border border-white/12 bg-white/[0.055] p-4 backdrop-blur sm:w-[48vw] sm:min-w-[48vw] lg:w-auto lg:min-w-0 lg:rounded-[2rem] lg:p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <span
                    className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-xl lg:h-14 lg:w-14 lg:rounded-2xl ${item.accent}`}
                  >
                    <Icon size={23} />
                  </span>
                  <span className="font-display text-5xl font-black tracking-[-0.08em] text-white/10">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] lg:mt-8 lg:text-xs lg:tracking-[0.17em]">
                  {item.time ? (
                    <>
                      <span className="text-[#8fcbd0]">{item.time}</span>
                      <span className="text-white/20">/</span>
                    </>
                  ) : null}
                  <span className="text-white/45">{item.duration}</span>
                </div>
                <div className="mt-3 inline-flex rounded-full border border-white/12 bg-white/[0.06] px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white/55">
                  {item.product}
                </div>
                <h3 className="mt-3 text-xl font-black leading-tight tracking-[-0.035em] lg:text-2xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-white/55 lg:text-sm">
                  {item.description}
                </p>
                {item.highlights?.length ? (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {item.highlights.map((highlight) => (
                      <span
                        key={highlight}
                        className="rounded-full bg-white/[0.075] px-2.5 py-1 text-[9px] font-bold text-white/65"
                      >
                        {highlight}
                      </span>
                    ))}
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function CommunitySection({ config }: { config: EventProductConfig }) {
  return (
    <section className="ep-community overflow-hidden px-3 py-10 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-5 sm:gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/12 px-3 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-primary-deep">
              <Sparkles size={14} /> {config.communityEyebrow || "bir geceden fazlası"}
            </div>
            <h2 className="mt-3 font-brand text-4xl leading-[0.85] sm:mt-5 sm:text-7xl">
              {config.communityTitle || "notwork community"}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
              {config.communityDescription ||
                "Bir gecede tanışıp kaybolmak yerine, doğru bağlantıları community içinde büyütüyoruz. Etkinlik biter; sohbet, network ağı ve yeni buluşmalar devam eder."}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-7 sm:gap-3">
              <Link
                to={config.english ? "/en/networking" : config.german ? "/de/networking" : "/networking"}
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2.5 text-xs font-black text-background transition hover:bg-primary-deep sm:px-5 sm:py-3 sm:text-sm"
              >
                {config.english ? "Explore the community" : config.german ? "Community entdecken" : "Community’ye katıl"}{" "}
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          <div className="-mx-3 overflow-x-auto px-3 pb-2 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
            <div className="flex min-w-max gap-3">
              {config.communityGallery.map((src, index) => (
                <div
                  key={src}
                  className={`relative w-[42vw] min-w-36 max-w-52 overflow-hidden rounded-[1.75rem] border border-white bg-[#0a1618] shadow-[var(--shadow-card)] ${
                    index % 2 === 1 ? "mt-8" : ""
                  }`}
                >
                  <div className="aspect-[4/5]">
                    <img
                      src={src}
                      alt={
                        config.english ? "Photo from a past notwork event" : config.german
                          ? "Foto von einem notwork Event"
                          : "notwork community etkinlik anı"
                      }
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-12 text-[10px] font-black uppercase tracking-[0.18em] text-white/80">
                    notwork / {String(index + 1).padStart(2, "0")}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FloatingTicketCta({
  config,
  selectedOption,
  onTicketRedirect,
}: {
  config: EventProductConfig;
  selectedOption: EventTicketOption;
  onTicketRedirect: () => void;
}) {
  const className =
    "ep-float fixed bottom-3 z-40 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/20 bg-[#071416]/94 px-3 py-2 text-xs font-bold text-white shadow-[0_18px_55px_rgba(5,22,24,0.3)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-primary-deep sm:bottom-5 sm:min-h-12 sm:px-4";
  if (config.waitlist) return <a href={config.waitlist.url} target="_blank" rel="noopener noreferrer" className={className}>{config.waitlist.label} <ArrowRight size={16}/></a>;
  if (config.application) return <a href="#biletler" className={className}>Katılım için başvur <ArrowRight size={16}/></a>;
  const content = (
    <>
      <Ticket size={15} /> {config.comingSoon ? "Coming Soon" : config.english ? "Get tickets" : "Bilet al"}
      <span className="rounded-full bg-white/12 px-2 py-1 text-[10px] text-white/75">
        {selectedOption.price.toFixed(config.currency === "EUR" ? 2 : 0)} {config.currency === "EUR" ? "€" : "TL"}
      </span>
    </>
  );

  if (config.ticketUrl) {
    return (
      <a
        href={config.ticketUrl}
        target="_blank"
        rel="noreferrer"
        data-analytics="ticket_click"
        data-analytics-label={`${config.date} sabit ${selectedOption.name} bilet`}
        data-meta-event="TicketButtonClick"
        data-meta-event-type="custom"
        data-meta-content={`${config.trackingName} bileti`}
        data-meta-content-id={config.trackingId}
        data-meta-event-id={config.trackingId}
        data-meta-event-title={config.trackingName}
        data-meta-event-date={config.date}
        data-meta-button-location="floating_cta"
        data-meta-ticket-option={selectedOption.id}
        data-meta-ticket-price={selectedOption.price}
        data-meta-currency={config.currency || "TRY"}
        data-meta-country={config.country || "TR"}
        onClick={onTicketRedirect}
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <a
      href="#biletler"
      className={className}
      aria-label={config.english ? "Go to ticket options" : config.german ? "Zu den Ticketoptionen" : "Bilet seçeneklerine git"}
    >
      {content}
    </a>
  );
}
