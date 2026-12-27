import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Faq } from "@/components/Faq";
import { UpcomingCard } from "@/components/HomeAgenda";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { photoSizes } from "@/lib/photo";
import { splitSiteEvents, type SiteEvent } from "@/lib/site-events";
import { ArchiveCard, pastNights } from "@/routes/etkinlikler";

const city = "İzmir";
const how = [
  [
    "Önce hikayeler",
    "Sahne gecelerinde üç kişi, onar dakikada olmamış bir işini ve ondan ne öğrendiğini anlatır. Konular kariyer, ilişki ve macera.",
  ],
  [
    "Sonra tanışma",
    "Telefonundan ne aradığını ve neye yardım edebileceğini yazarsın. Match sana uygun kişileri bulur, sohbete o grupla başlarsın.",
  ],
  [
    "Her gece aynı değil",
    "notwork sahne hikaye ağırlıklı. notwork fast beş kişilik masalarda geçer. notwork kulis'te iş hayatında yaşananları uzmanla konuşuruz.",
  ],
  [
    "Nerede buluşuyoruz?",
    "İzmir'de Rene Lokal, Sosyal Sahne, Köşk Alsancak, Mahal Bomonti ve İstinyeArt'ta buluştuk. Her gecenin adresi kendi sayfasında yazar.",
  ],
];

const day = (event: SiteEvent) =>
  new Intl.DateTimeFormat("tr-TR", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${event.dateIso}T12:00:00Z`));

function questions(upcoming: SiteEvent[]) {
  const priced = upcoming.filter((event) => event.price);
  return [
    {
      q: "İzmir'de sıradaki networking etkinliği ne zaman?",
      a: upcoming.length
        ? upcoming
            .map((event) =>
              [`${day(event)}: ${event.title}`, event.venue, event.time].filter(Boolean).join(", "),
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
                .map((event) => `${day(event)} ${event.title}: ${event.price}'den başlıyor`)
                .join(". ") + ".",
          },
        ]
      : []),
    {
      q: "Tek başıma gelebilir miyim?",
      a: "Evet. Tek kişilik bilet var, Match de konuşacağın kişileri bulur.",
    },
    {
      q: "Girişimci olmam gerekiyor mu?",
      a: "Hayır. Bileti olan herkes gelebilir. Etkinlikler 18 yaş ve üzeri için.",
    },
  ];
}

export function IzmirNights() {
  const upcoming = splitSiteEvents().upcoming.filter((event) => event.city === city);
  const past = pastNights(city);
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ab iz">
        <section className="ab-top">
          <img
            src="/community/26.jpg"
            {...photoSizes("/community/26.jpg", "100vw")}
            alt="İzmir'deki notwork gecesinde salonu dolduran katılımcılar"
            fetchPriority="high"
          />
          <div className="ev-in">
            <h1>izmir networking etkinliği</h1>
            <p>Hikaye dinlediğin, sonra aynı odada yeni insanlarla tanıştığın geceler.</p>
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
            <RevealText text="gece nasıl geçiyor?" effect="rise" />
          </h2>
          <dl>
            {how.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="ev-past ev-in">
          <h2>
            <RevealText text="izmir'de geride kalanlar" effect="brush" /> <span>{past.length}</span>
          </h2>
          <ul>
            {past.map((event) => (
              <li key={event.id}>
                <ArchiveCard event={event} />
              </li>
            ))}
          </ul>
          <Link to="/etkinlikler" className="iz-all">
            Bütün etkinlikler <ArrowUpRight size={20} aria-hidden="true" />
          </Link>
        </section>

        <Faq items={questions(upcoming)} />
      </main>
      <SiteFooter />
    </div>
  );
}
