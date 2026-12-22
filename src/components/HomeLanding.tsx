import { munichEvent } from "@/lib/munich-event";
import { HomeAgenda } from "@/components/HomeAgenda";
import { HeroVideo, RevealText, RotatingWords, type RotatingWord } from "@/components/HomeMotion";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import gallery2 from "@/assets/gallery/notwork-2.jpg";
import gallery3 from "@/assets/gallery/notwork-3.jpg";
import gallery4 from "@/assets/gallery/notwork-4.jpg";
import gallery5 from "@/assets/gallery/notwork-5.jpg";
import gallery6 from "@/assets/gallery/notwork-6.jpg";
import gallery8 from "@/assets/gallery/notwork-8.jpg";
import gallery9 from "@/assets/gallery/notwork-9.jpg";
import gallery10 from "@/assets/gallery/notwork-10.jpg";
import gallery12 from "@/assets/gallery/notwork-12.jpg";
import gallery13 from "@/assets/gallery/notwork-13.jpg";
import { InterviewReels } from "@/components/InterviewReels";
import { SiteNav, SiteFooter } from "@/components/SiteNav";
import { GermanySite } from "@/components/germany/GermanySite";
import { homeText, germanFaq, englishHomeText, englishFaq } from "@/lib/home-language";

const communityGalleryImageOrder = [25, 24, 23, 21, 20, 19, 2, 3, 27, 26, 8, 14, 13, 7, 9, 12, 15];

const gallery = [
  ...communityGalleryImageOrder.slice(0, 8).map((imageNumber) => `/community/${imageNumber}.jpg`),
  gallery13,
  `/community/${communityGalleryImageOrder[8]}.jpg`,
  gallery12,
  `/community/${communityGalleryImageOrder[9]}.jpg`,
  gallery2,
  `/community/${communityGalleryImageOrder[10]}.jpg`,
  gallery3,
  `/community/${communityGalleryImageOrder[11]}.jpg`,
  gallery4,
  `/community/${communityGalleryImageOrder[12]}.jpg`,
  gallery10,
  `/community/${communityGalleryImageOrder[13]}.jpg`,
  gallery9,
  `/community/${communityGalleryImageOrder[14]}.jpg`,
  gallery8,
  `/community/${communityGalleryImageOrder[15]}.jpg`,
  gallery6,
  `/community/${communityGalleryImageOrder[16]}.jpg`,
  gallery5,
];

const faq = [
  {
    q: "notwork tam olarak ne?",
    a: "notwork, Türkiye ve Almanya’da buluşmalar düzenler. Etkinliklerde gerçek deneyimleri ve onlardan öğrendiklerimizi paylaşır, yeni insanlarla tanışırız.",
  },
  {
    q: "Sahnede kimler var?",
    a: "Her event 4 konuşmacı ağırlıyor. Her biri 10 dakikada bir deneyimini, çıkardığı dersi ve dönüşümünü sunumla anlatıyor.",
  },
  {
    q: "Konu akışı nasıl seçiliyor?",
    a: "Üç kol üzerinden ilerliyoruz: kariyer, ilişki ve macera. Her eventte bu üç perspektiften farklı hayatlar dinliyoruz.",
  },
  {
    q: "Networking ne zaman?",
    a: "Sunumlar bittikten sonra. Öncesinde ısınmak için mikrofonu seyirciye uzatıp interaktif bir oyun oynuyoruz.",
  },
  {
    q: "Ben de sahneye çıkabilir miyim?",
    a: "Evet. Sunum yükle sayfasından sunumunu ve hikâyeni gönder, sana WhatsApp'tan dönelim.",
  },
];

export function HomeLanding({ german = false, english = false, country }: { german?: boolean; english?: boolean; country?: "DE" }) {
  const content = (
    <>
      <Hero german={german} english={english} germany={country === "DE" || german} />
      <Nedir german={german} english={english} />
      <InterviewReels german={german} english={english} />
      <Gallery german={german} english={english} />
      <FAQ german={german} english={english} />
    </>
  );
  if (german)
    return (
      <GermanySite active="/de" home>
        {content}
      </GermanySite>
    );
  return (
    <div className="min-h-screen flex flex-col">
      <SiteNav />
      <main className="flex-1 regional-home-content home">{content}</main>
      <SiteFooter />
    </div>
  );
}

// Card photos: stage format, then fast format.
const experiencePhotos = [
  [24, 21, 26, 3],
  [2, 20, 9, 19],
];
const bandPhotos = [24, 3, 9, 26];
const bandWords = {
  tr: ["başarısızlık hikayeleri", "networking", "kreatif", "sahne"],
  en: ["stories of failure", "networking", "creative", "stage"],
  de: ["geschichten vom scheitern", "networking", "kreativ", "bühne"],
};

const heroWords: Record<"tr" | "en" | "de", RotatingWord[]> = {
  tr: [
    { text: "networking club", effect: "type" },
    { text: "kreatif eventler", effect: "brush" },
    { text: "topluluk", effect: "rise" },
    { text: "notworking club", effect: "type" },
    { text: "başarısızlık hikayeleri", effect: "brush" },
  ],
  en: [
    { text: "networking club", effect: "type" },
    { text: "creative events", effect: "brush" },
    { text: "community", effect: "rise" },
  ],
  de: [
    { text: "Networking-Club", effect: "type" },
    { text: "kreative Events", effect: "brush" },
    { text: "Community", effect: "rise" },
  ],
};

function Hero({ german, english, germany }: { german: boolean; english: boolean; germany: boolean }) {
  const t = english ? (text: string) => englishHomeText[text] ?? text : homeText(german);
  const language = english ? "en" : german ? "de" : "tr";
  return (
    <section className="hh">
      <HeroVideo />
      <div className="hh-copy">
        <h1 aria-label={`notwork, ${heroWords[language][0].text}`}>
          <span className="hh-brand" aria-hidden="true">
            {[..."notwork"].map((letter, index) => (
              <span key={index} style={{ animationDelay: `${index * 55}ms` }}>
                {letter}
              </span>
            ))}
          </span>
          <RotatingWords words={heroWords[language]} />
        </h1>
        <p>{t("Network etkinlikleri ve çözümleri üreten networking platformu.")}</p>
      </div>
      <div className="hh-agenda" aria-label={t("Sonraki etkinlikler")}>
        <HomeAgenda language={language} initialCity={germany ? "Münih" : null} />
      </div>
      <div className="hh-band" aria-hidden="true">
        <div>
          {[0, 1].map((copy) => (
            <span key={copy}>
              {bandWords[language].map((word, index) => (
                <span key={word}>
                  {word}
                  <img src={`/community/${bandPhotos[index]}.jpg`} alt="" loading="lazy" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Nedir({ german, english }: { german: boolean; english: boolean }) {
  const t = english ? (text: string) => englishHomeText[text] ?? text : homeText(german);
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    {
      name: english ? "Stage" : german ? "Bühne" : "sahne",
      href: english ? "/en/22-november" : german ? munichEvent.path : ("/22-kasim" as const),
      items: [
        {
          n: "01",
          t: t("Başarısızlık hikayeleri"),
          d: t("Deneyip olmadığında yaşananları ilk ağızdan dinle."),
        },
        { n: "02", t: t("İşe yarayan dersler"), d: t("Deneyimlerden kendi yoluna bir şeyler al.") },
        {
          n: "03",
          t: t("İnteraktif sahne"),
          d: t("WordCloud ve mini oyunlarla seyirci de akışa katılır."),
        },
        {
          n: "04",
          t: t("Sonra networking"),
          d: t("Sunum sonrası ntw.match.lab ile doğru bağlantı zamanı."),
        },
      ],
    },
    {
      name: "fast",
      href: english ? "/en/events" : german ? ("/de/events" as const) : ("/etkinlikler" as const),
      items: [
        {
          n: "01",
          t: t("Problemini hızlıca çöz"),
          d: t("ntw.five ile problemini anlayıp çözüm üretebilecek gerçek bağlantılar edin."),
        },
        {
          n: "02",
          t: t("İşine yarayan bağlantılar"),
          d: t("Etkinlikten sonra da iletişimde kalacağın güçlü bir network oluştur."),
        },
        {
          n: "03",
          t: t("Doğru insanlarla tanış"),
          d: t("ntw.match.lab ile ihtiyacına, niyetine ve katkına uygun insanları bul."),
        },
        {
          n: "04",
          t: t("DJ, canlı müzik, keyifli ortam"),
          d: t("Sıkıcı kartvizit trafiği yerine community enerjisiyle rahatça tanış."),
        },
      ],
    },
  ];
  const activeEvent = slides[activeSlide];

  return (
    <section id="nedir" className="xp">
      <div className="xp-head">
        <h2>
          <RevealText key={activeEvent.name} text={activeEvent.name} effect="brush" />{" "}
          {english ? "at notwork: what to expect" : t("deneyiminde seni ne bekliyor?")}
        </h2>
        <div className="xp-tabs">
          {slides.map((slide, index) => (
            <button key={slide.name} type="button" aria-pressed={activeSlide === index} onClick={() => setActiveSlide(index)}>
              {slide.name}
            </button>
          ))}
          <Link to={activeEvent.href}>{t("Etkinliği incele ↗").replace(" ↗", "")}</Link>
        </div>
      </div>
      <ul key={activeEvent.name} className="xp-cards" tabIndex={0} aria-label={activeEvent.name}>
        {activeEvent.items.map((item, index) => (
          <li key={item.n}>
            <img src={`/community/${experiencePhotos[activeSlide][index]}.jpg`} alt="" loading="lazy" width={1080} height={1350} />
            <div>
              <h3>{item.t}</h3>
              <p>{item.d}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Gallery({ german, english }: { german: boolean; english: boolean }) {
  const t = english ? (text: string) => englishHomeText[text] ?? text : homeText(german);
  const sliderRef = useRef<HTMLDivElement>(null);
  const resumeAutoScrollAtRef = useRef(0);
  const loop = [...gallery, ...gallery];

  useEffect(() => {
    const slider = sliderRef.current;
    if (!slider || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let animationFrame = 0;
    let previousTime = performance.now();

    const moveSlider = (currentTime: number) => {
      const elapsed = Math.min(currentTime - previousTime, 50);
      previousTime = currentTime;

      if (currentTime >= resumeAutoScrollAtRef.current) {
        slider.scrollLeft += elapsed * 0.007;
        const loopPoint = slider.scrollWidth / 2;
        if (slider.scrollLeft >= loopPoint) slider.scrollLeft -= loopPoint;
      }

      animationFrame = window.requestAnimationFrame(moveSlider);
    };

    animationFrame = window.requestAnimationFrame(moveSlider);
    return () => window.cancelAnimationFrame(animationFrame);
  }, []);

  const pauseAutoScroll = (duration = 5000) => {
    resumeAutoScrollAtRef.current = performance.now() + duration;
  };

  const moveManually = (direction: -1 | 1) => {
    const slider = sliderRef.current;
    if (!slider) return;
    pauseAutoScroll();
    slider.scrollBy({
      left: direction * Math.min(slider.clientWidth * 0.78, 420),
      behavior: "smooth",
    });
  };

  return (
    <section id="galeri" className="mt-14 sm:mt-24">
      <div className="mx-auto mb-5 flex max-w-6xl items-end justify-between gap-3 px-4 sm:mb-7 sm:px-5">
        <div>
          <h2 className="font-display text-3xl font-bold sm:text-4xl"><RevealText text={t("Önceki eventlerden")} effect="underline" /></h2>
          <p className="mt-1.5 text-xs text-muted-foreground sm:mt-2 sm:text-sm">
            {t("Kaydır veya oklarla fotoğrafları incele.")}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => moveManually(-1)}
            aria-label={t("Önceki fotoğraf")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-base font-black transition hover:border-primary hover:bg-primary/10 sm:h-10 sm:w-10 sm:text-lg"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => moveManually(1)}
            aria-label={t("Sonraki fotoğraf")}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-base font-black transition hover:border-primary hover:bg-primary/10 sm:h-10 sm:w-10 sm:text-lg"
          >
            →
          </button>
        </div>
      </div>
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-background to-transparent z-10" />
        <div
          ref={sliderRef}
          onPointerDown={() => {
            resumeAutoScrollAtRef.current = Number.POSITIVE_INFINITY;
          }}
          onPointerUp={() => pauseAutoScroll()}
          onPointerCancel={() => pauseAutoScroll()}
          onPointerLeave={() => pauseAutoScroll()}
          onWheel={() => pauseAutoScroll()}
          className="cursor-grab overflow-x-auto px-4 pb-3 active:cursor-grabbing [scrollbar-width:thin] sm:px-5"
        >
          <div className="flex w-max snap-x snap-mandatory gap-4">
            {loop.map((src, i) => (
              <img
                key={`${src}-${i}`}
                src={src}
                alt={`notwork ${english ? "Event photo" : german ? "Eventfoto" : "event anı"} ${(i % gallery.length) + 1}`}
                loading="lazy"
                width={1024}
                height={1024}
                draggable={false}
                className="h-52 w-auto shrink-0 snap-start select-none rounded-2xl object-cover sm:h-72"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function FAQ({ german, english }: { german: boolean; english: boolean }) {
  const t = english ? (text: string) => englishHomeText[text] ?? text : homeText(german);
  return (
    <section className="mx-auto mt-14 max-w-3xl px-4 sm:mt-24 sm:px-5">
      <h2 className="font-display font-bold text-3xl sm:text-4xl text-center">
        <RevealText text={t("Sık sorulanlar")} effect="rise" />
      </h2>
      <p className="mt-3 text-center text-muted-foreground">
        {t("Aklında kalan her şey, hızlıca.")}
      </p>
      <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-card sm:mt-8">
        {(english ? englishFaq : german ? germanFaq : faq).map((f, i) => (
          <FaqItem key={i} q={f.q} a={f.a} defaultOpen={i === 0} />
        ))}
      </div>
    </section>
  );
}

function FaqItem({ q, a, defaultOpen }: { q: string; a: string; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <button
      type="button"
      onClick={() => setOpen((o) => !o)}
      className="w-full px-4 py-4 text-left sm:px-6 sm:py-5"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-display font-semibold text-base sm:text-lg">{q}</span>
        <span
          className={`shrink-0 w-7 h-7 rounded-full bg-primary/15 text-primary-deep flex items-center justify-center font-bold transition-transform ${open ? "rotate-45" : ""}`}
        >
          +
        </span>
      </div>
      <div
        className={`grid transition-all duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"}`}
      >
        <div className="overflow-hidden text-muted-foreground leading-relaxed">{a}</div>
      </div>
    </button>
  );
}
