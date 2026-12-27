import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Faq, type FaqItem } from "@/components/Faq";
import { UpcomingCard } from "@/components/HomeAgenda";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { networkingPages, type NetworkingPlace } from "@/lib/networking-pages";
import { photoSizes } from "@/lib/photo";
import { splitSiteEvents, type SiteEvent } from "@/lib/site-events";
import { ArchiveCard } from "@/components/EventsCatalog";
import { pastNights } from "@/lib/event-catalog";

/** What one place says about its nights. Dates, venues and prices come from the event list. */
export type CityNightsContent = {
  place: NetworkingPlace;
  /** Cities whose nights the page lists. */
  cities: string[];
  title: string;
  intro: string;
  photo: { src: string; alt: string; position?: string };
  howTitle: string;
  how: [title: string, text: string][];
  pastTitle: string;
  /** Answers only this place needs; date and price questions are added from the event list. */
  questions: FaqItem[];
};

const day = (event: SiteEvent) =>
  new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${event.dateIso}T12:00:00Z`));

const locative = {
  Türkiye: "Türkiye'de",
  İzmir: "İzmir'de",
  Ankara: "Ankara'da",
  Münih: "Münih'te",
};

function questions({ place, cities, questions: own }: CityNightsContent, upcoming: SiteEvent[]) {
  const priced = upcoming.filter((event) => event.price);
  // One city needs no naming; a page about several does.
  const name = (event: SiteEvent) =>
    cities.length > 1 ? `${event.title} ${event.city}` : event.title;
  return [
    {
      q: `${locative[place]} sıradaki networking etkinliği ne zaman?`,
      a: upcoming.length
        ? upcoming
            .map((event) =>
              [`${day(event)}: ${name(event)}`, event.venue, event.time].filter(Boolean).join(", "),
            )
            .join(". ") + "."
        : "Şu an duyurulmuş bir tarih yok. Yeni tarihleri Instagram'da paylaşıyoruz.",
    },
    ...(priced.length
      ? [
          {
            q: "Bilet ne kadar?",
            a:
              priced
                .map((event) => `${day(event)} ${name(event)}: ${event.price}'den başlıyor`)
                .join(". ") + ".",
          },
        ]
      : []),
    ...own,
  ];
}

export function CityNights({ content }: { content: CityNightsContent }) {
  const { place, cities, photo } = content;
  const upcoming = splitSiteEvents().upcoming.filter((event) => cities.includes(event.city));
  const past = pastNights(cities);
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ab iz">
        <section className="ab-top">
          <img
            src={photo.src}
            {...photoSizes(photo.src, "100vw")}
            alt={photo.alt}
            style={{ objectPosition: photo.position }}
            fetchPriority="high"
          />
          <div className="ev-in">
            <h1>{content.title}</h1>
            <p>{content.intro}</p>
            <a href="#tarihler">
              Tarihleri gör <ArrowDown size={20} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="ab-night" id="tarihler">
          <div className="ev-in">
            <h2>
              <RevealText text="sıradaki geceler" effect="rise" />
            </h2>
            {upcoming.length > 0 ? (
              <ul className="ag-next" data-count={upcoming.length}>
                {upcoming.map((event) => (
                  <UpcomingCard key={event.id} event={event} language="tr" />
                ))}
              </ul>
            ) : (
              <p className="ev-none">
                Şu an duyurulmuş bir tarih yok.{" "}
                <a
                  href="https://www.instagram.com/notwork.ntw/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Yeni tarihleri Instagram'da gör
                </a>
              </p>
            )}
          </div>
        </section>

        <section className="iz-how ev-in">
          <h2>
            <RevealText text={content.howTitle} effect="rise" />
          </h2>
          <dl>
            {content.how.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ev-past ev-in">
          <h2>
            <RevealText text={content.pastTitle} effect="brush" /> <span>{past.length}</span>
          </h2>
          <ul>
            {past.map((event) => (
              <li key={event.id}>
                <ArchiveCard event={event} />
              </li>
            ))}
          </ul>
          <nav className="iz-links" aria-label="Diğer şehirler">
            {networkingPages
              .filter((page) => page.place !== place)
              .map((page) => (
                <Link key={page.path} to={page.path}>
                  {page.label} <ArrowUpRight size={20} aria-hidden="true" />
                </Link>
              ))}
            <Link to="/networking-rehberi">
              Networking rehberi <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
            <Link to="/etkinlikler">
              Bütün etkinlikler <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </nav>
        </section>

        <Faq items={questions(content, upcoming)} />
      </main>
      <SiteFooter />
    </div>
  );
}
