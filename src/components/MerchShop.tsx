import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { Language } from "@/components/HomeAgenda";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";

const copy = {
  tr: {
    title: "geceyi üstünde taşı",
    intro: "Etkinliklerde gördüğün notwork ürünleri. Hepsi yakında satışta.",
    notify: "Satışa çıkınca haber ver",
    subject: "Satışa çıkınca haber ver",
    end: "önce etkinlikte gör",
    events: "Etkinlikleri gör",
    names: ["tişört", "sticker + anahtarlık", "anahtarlık"],
    texts: [
      "Önünde küçük, sırtında büyük notwork baskısı var.",
      "notwork çizimleri ve anahtarlık bir arada.",
      "Çantana ya da anahtarına tak.",
    ],
    alts: [
      "Masaya serilmiş, sırtı notwork baskılı beyaz tişört",
      "notwork sticker sayfaları ve anahtarlık",
      "Mavi notwork anahtarlık",
    ],
  },
  en: {
    title: "wear the night",
    intro: "The notwork pieces you see at our events. All of them go on sale soon.",
    notify: "Tell me when it's on sale",
    subject: "Tell me when it's on sale",
    end: "see them at an event first",
    events: "See events",
    names: ["t-shirt", "stickers + keychain", "keychain"],
    texts: [
      "Small notwork print on the front, big one on the back.",
      "notwork drawings and a keychain in one set.",
      "For your bag or your keys.",
    ],
    alts: [
      "White t-shirt with a notwork back print laid over a table",
      "Sheets of notwork stickers and a keychain",
      "Blue notwork keychain",
    ],
  },
  de: {
    title: "trag den abend",
    intro: "Die notwork Stücke, die du auf unseren Events siehst. Bald erhältlich.",
    notify: "Sag mir Bescheid",
    subject: "Sag mir Bescheid, wenn es erhältlich ist",
    end: "sieh sie zuerst beim event",
    events: "Events ansehen",
    names: ["t-shirt", "sticker + anhänger", "anhänger"],
    texts: [
      "Kleiner notwork Print vorne, großer auf dem Rücken.",
      "notwork Zeichnungen und Anhänger im Set.",
      "Für deine Tasche oder deine Schlüssel.",
    ],
    alts: [
      "Weißes T-Shirt mit notwork Rückenprint auf einem Tisch",
      "notwork Stickerbögen und ein Anhänger",
      "Blauer notwork Anhänger",
    ],
  },
} as const;

// `zoom` crops the set photo to the keychain, which has no photo of its own.
const products = [
  { id: "tshirt", photos: [11, 1], tone: "lilac" },
  { id: "set", photos: [12], tone: "sand" },
  { id: "keychain", photos: [12], tone: "mint", zoom: true },
];

export function MerchShop({ language }: { language: Language }) {
  const t = copy[language];
  const events =
    language === "en" ? "/en/events" : language === "de" ? "/de/events" : "/etkinlikler";
  return (
    <div className="min-h-screen">
      <SiteNav german={language === "de"} />
      <main className="home ms">
        <section className="ab-top ms-top">
          <img src="/community/9.jpg" alt="" fetchPriority="high" />
          <div className="ev-in">
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
          </div>
        </section>
        <ul className="ms-list ev-in">
          {products.map((product, index) => (
            <li key={product.id} data-tone={product.tone}>
              <div className="ms-photos">
                {product.photos.map((n, photo) => (
                  <span key={n} data-zoom={product.zoom ? "" : undefined}>
                    <img
                      src={`/community/${n}.jpg`}
                      alt={photo === 0 ? t.alts[index] : ""}
                      loading="lazy"
                    />
                  </span>
                ))}
              </div>
              <div className="ms-text">
                <h2>{t.names[index]}</h2>
                <p>{t.texts[index]}</p>
                <a
                  href={`mailto:berk@notwork.me?subject=${encodeURIComponent(`notwork merch, ${t.names[index]}: ${t.subject}`)}`}
                >
                  {t.notify} <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
        <section className="np-join">
          <div className="ev-in">
            <h2>
              <RevealText text={t.end} effect="rise" />
            </h2>
            <Link to={events}>
              {t.events} <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter german={language === "de"} />
    </div>
  );
}
