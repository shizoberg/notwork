import { photoSizes } from "@/lib/photo";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Play } from "lucide-react";
import { useState } from "react";
import type { Language } from "@/components/HomeAgenda";
import { RevealText } from "@/components/HomeMotion";
import { NotworkFacts } from "@/components/NotworkFacts";
import { SiteFooter, SiteNav } from "@/components/SiteNav";

const photo = (n: number) => `/community/${n}.jpg`;

const copy = {
  tr: {
    title: "tanışmayı tesadüfe bırakmıyoruz",
    intro:
      "notwork, gerçek hikayelerin anlatıldığı ve doğru insanların tanıştığı geceler düzenler.",
    events: "Etkinlikleri gör",
    night: "bir gece nasıl geçer?",
    moments: [
      [24, "Biri hikayesini anlatır", "Sahnede olmamış işler ve onlardan kalanlar var."],
      [26, "Salon katılır", "Canlı sorulara telefonundan cevap verirsin."],
      [2, "Match seni buluşturur", "Ne aradığına göre konuşacağın kişileri bulur."],
      [19, "Sohbet sürer", "Tanıştığın insanlarla gece devam eder."],
    ],
    formats: "üç farklı gece",
    kinds: [
      [8, "sahne", "Başarısızlık hikayeleri, ardından networking."],
      [3, "fast", "Daha az sahne, daha çok sohbet."],
      [22, "kulis", "Sahnenin arkasına geçtiğimiz gece."],
    ],
    founders: "Berk ve Armağan anlatıyor",
    play: "Videoyu oynat",
    end: "aynı odada buluşalım",
    group: "notwork gecesinde bir araya gelen topluluk",
  },
  en: {
    title: "we don't leave meeting people to chance",
    intro: "notwork hosts nights where real stories are told and the right people meet.",
    events: "See events",
    night: "how does a night go?",
    moments: [
      [24, "Someone tells their story", "On stage: things that failed, and what they left behind."],
      [26, "The room joins in", "You answer live questions from your phone."],
      [2, "Match brings you together", "It finds people to talk to, based on what you need."],
      [19, "The talk goes on", "The night continues with the people you met."],
    ],
    formats: "three kinds of night",
    kinds: [
      [8, "sahne", "Stories of failure, then networking."],
      [3, "fast", "Less stage, more conversation."],
      [22, "kulis", "The night we go behind the stage."],
    ],
    founders: "Told by Berk and Armağan",
    play: "Play video",
    end: "let's meet in the same room",
    group: "The community together at a notwork night",
  },
  de: {
    title: "begegnungen sind kein zufall",
    intro:
      "notwork veranstaltet Abende, an denen echte Geschichten erzählt werden und die richtigen Menschen sich kennenlernen.",
    events: "Events ansehen",
    night: "wie läuft ein abend ab?",
    moments: [
      [24, "Jemand erzählt", "Auf der Bühne: was nicht geklappt hat und was davon blieb."],
      [26, "Der Saal macht mit", "Du beantwortest Live-Fragen mit deinem Handy."],
      [2, "Match bringt euch zusammen", "Es findet Menschen, die zu deinem Anliegen passen."],
      [19, "Das Gespräch geht weiter", "Der Abend läuft mit neuen Kontakten weiter."],
    ],
    formats: "drei arten von abenden",
    kinds: [
      [8, "sahne", "Geschichten vom Scheitern, danach Networking."],
      [3, "fast", "Weniger Bühne, mehr Gespräch."],
      [22, "kulis", "Der Abend hinter der Bühne."],
    ],
    founders: "Erzählt von Berk und Armağan",
    play: "Video abspielen",
    end: "treffen wir uns im selben raum",
    group: "Die Community an einem notwork Abend",
  },
} as const;

const eventsPath = { tr: "/etkinlikler", en: "/en/events", de: "/de/events" } as const;

export function AboutNotwork({ language }: { language: Language }) {
  const t = copy[language];
  const [playing, setPlaying] = useState(false);
  return (
    <div className="min-h-screen">
      <SiteNav german={language === "de"} />
      <main className="home ab">
        <section className="ab-top">
          <img src={photo(25)} {...photoSizes(photo(25), "100vw")} alt={t.group} fetchPriority="high" />
          <div className="ev-in">
            <h1>{t.title}</h1>
            <p>{t.intro}</p>
            <Link to={eventsPath[language]}>
              {t.events} <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="ab-night">
          <h2 className="ev-in">
            <RevealText text={t.night} effect="rise" />
          </h2>
          <ol>
            {t.moments.map(([n, title, text]) => (
              <li key={n}>
                <img src={photo(n)} {...photoSizes(photo(n), "(min-width: 768px) 33vw, 100vw")} alt="" loading="lazy" />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="ab-kinds ev-in">
          <h2>
            <RevealText text={t.formats} effect="rise" />
          </h2>
          <ul>
            {t.kinds.map(([n, name, text]) => (
              <li key={n}>
                <img src={photo(n)} {...photoSizes(photo(n), "(min-width: 768px) 33vw, 100vw")} alt="" loading="lazy" />
                <div>
                  <h3>{name}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="ab-film">
          {playing ? (
            <iframe
              src="https://www.youtube-nocookie.com/embed/vtzncdq4Jlk?autoplay=1"
              title={t.founders}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <button type="button" onClick={() => setPlaying(true)}>
              <img src={photo(18)} {...photoSizes(photo(18), "(min-width: 768px) 50vw, 100vw")} alt="" loading="lazy" />
              <span className="ab-play">
                <Play size={34} fill="currentColor" aria-hidden="true" />
              </span>
              <strong>{t.founders}</strong>
              <span className="sr-only">{t.play}</span>
            </button>
          )}
        </section>

        {language === "tr" && <NotworkFacts />}

        <section className="np-join">
          <div className="ev-in">
            <h2>
              <RevealText text={t.end} effect="rise" />
            </h2>
            <Link to={eventsPath[language]}>
              {t.events} <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter german={language === "de"} />
    </div>
  );
}
