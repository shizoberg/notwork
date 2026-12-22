import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { WHATSAPP_CHANNEL_URL } from "@/components/WhatsAppChannelCta";
import { createSeo } from "@/lib/seo";

// Opening shot is the empty stage; the rest are from earlier notwork stages.
const stagePhotos = [
  { n: 22, alt: "Sahnede tek başına duran mikrofon ve notwork afişi" },
  { n: 24, alt: "Sahnede mikrofonla konuşan konuşmacı" },
  { n: 8, alt: "Sahnede sohbet eden iki kişi" },
  { n: 21, alt: "Karanlık salonda ekran önünde sunum" },
  { n: 14, alt: "Sahnede hikayesini anlatan konuşmacı" },
  { n: 26, alt: "Salonda oturan katılımcılar" },
];

export const Route = createFileRoute("/24-ocak")({
  head: () =>
    createSeo({
      title: "notwork kulis · 24 Ocak 2027, İzmir",
      description:
        "notwork kulis 24 Ocak 2027 Pazar günü İzmir'de. Mekan ve bilet bilgisi yakında.",
      path: "/24-ocak",
    }),
  component: KulisPage,
});

function KulisPage() {
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="kulis">
        <div
          className="kulis-photos"
          role="group"
          aria-label="Sahne fotoğrafları, yana kaydır"
          tabIndex={0}
        >
          {stagePhotos.map(({ n, alt }, index) => (
            <img
              key={n}
              src={`/community/${n}.jpg`}
              alt={alt}
              width={1080}
              height={1350}
              loading={index < 2 ? "eager" : "lazy"}
            />
          ))}
        </div>
        <div className="kulis-body">
          <h1>notwork kulis</h1>
          <dl>
            <div>
              <dt>Tarih</dt>
              <dd>24 Ocak 2027, Pazar</dd>
            </div>
            <div>
              <dt>Şehir</dt>
              <dd>İzmir</dd>
            </div>
            <div>
              <dt>Mekan ve bilet</dt>
              <dd>Yakında</dd>
            </div>
          </dl>
          <div className="ui-actions">
            <a
              className="ui-button"
              href={WHATSAPP_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics="click"
              data-analytics-label="Kulis WhatsApp"
            >
              WhatsApp'tan haber al
            </a>
            <Link className="ui-link" to="/sunum-yukle">
              Sahneye çıkmak istiyorum <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
