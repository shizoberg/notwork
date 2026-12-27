import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { FormField } from "@/components/FormField";
import { NightCard } from "@/components/NightCard";
import { ShareBar } from "@/components/ShareBar";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { cityEmoji } from "@/lib/city-emoji";
import {
  cardCode,
  cardLimits,
  longDay,
  nightFor,
  roles,
  shortDay,
  wishes,
  type NightCard as Card,
} from "@/lib/night-card";
import { shareText } from "@/lib/share-code";
import { splitSiteEvents, type SiteEvent } from "@/lib/site-events";

/** The night with its place, price and the way to a ticket. */
export function NightOffer({
  event,
  title,
  why,
}: {
  event: SiteEvent;
  title: string;
  why?: string;
}) {
  return (
    <div className="no">
      <p>{title}</p>
      <h2>{event.title}</h2>
      <p>
        {longDay(event.dateIso)}
        {event.time ? `, ${event.time}` : ""}. {event.venue.replace(" · ", ", ")}, {event.city}.
      </p>
      {why && <p>{why}</p>}
      <Link to={event.href ?? "/etkinlikler"} data-analytics-label={`Kart: bilet ${event.id}`}>
        Bileti al
        {event.price && (
          <span>
            {event.price}
            {event.perk ? `, ${event.perk}` : ""}
          </span>
        )}
        <ArrowUpRight size={20} aria-hidden="true" />
      </Link>
    </div>
  );
}

function Choices({
  options,
  onPick,
}: {
  options: { id: string; emoji: string; answer: string; note?: string; colour?: string }[];
  onPick: (index: number) => void;
}) {
  return (
    <ul className="cm-choices">
      {options.map((option, index) => (
        <li key={option.id}>
          <button
            type="button"
            style={{ "--tint": option.colour } as CSSProperties}
            data-analytics-label={`Kart sorusu: ${option.id}`}
            onClick={() => onPick(index)}
          >
            <span className="emoji" aria-hidden="true">
              {option.emoji}
            </span>
            <span>
              {option.answer}
              {option.note && <small>{option.note}</small>}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const elsewhere = "başka";

/** Three questions, a name, then a card to send and the night that fits. Nothing is stored. */
export function CardMaker() {
  const { upcoming } = splitSiteEvents();
  const cities = [...new Set(upcoming.map((event) => event.city))];
  const [step, setStep] = useState(0);
  const [role, setRole] = useState(0);
  const [wish, setWish] = useState(0);
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [job, setJob] = useState("");
  const [wrong, setWrong] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const steps = 4;
  const done = step === steps;
  const { event, why } = nightFor(city, wish);
  const card: Card = { name: shareText(name, cardLimits.name) || "adın", job, role, event };

  // The next question is read out and the keyboard continues from it.
  useEffect(() => {
    if (moved.current) title.current?.focus({ preventScroll: true });
    if (moved.current) window.scrollTo({ top: 0 });
    moved.current = true;
  }, [step]);

  const finish = (submitted: FormEvent) => {
    submitted.preventDefault();
    if (!shareText(name, cardLimits.name))
      return setWrong("Adını sadece harflerle yaz, link ya da numara olmasın.");
    if (job.trim() && !shareText(job, cardLimits.job))
      return setWrong("İşini kısaca yaz, link ya da numara olmasın.");
    setJob(shareText(job, cardLimits.job));
    setWrong("");
    setStep(steps);
  };
  const next = () => setStep((now) => now + 1);

  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home cm" data-done={done}>
        <div className="ev-in">
          <div className="cm-side" key={step}>
            {!done && (
              <div className="cm-steps">
                {step > 0 && (
                  <button type="button" onClick={() => setStep(step - 1)}>
                    <ArrowLeft size={18} aria-hidden="true" /> Geri
                  </button>
                )}
                <span>
                  {step + 1} / {steps}
                </span>
              </div>
            )}
            {step === 0 && (
              <>
                <h1 ref={title} tabIndex={-1}>
                  salona girdin, ilk ne yaparsın?
                </h1>
                <Choices
                  options={[...roles]}
                  onPick={(index) => {
                    setRole(index);
                    next();
                  }}
                />
              </>
            )}
            {step === 1 && (
              <>
                <h1 ref={title} tabIndex={-1}>
                  eve neyle dönmek istersin?
                </h1>
                <Choices
                  options={wishes.map((item) => ({ ...item, colour: roles[role].colour }))}
                  onPick={(index) => {
                    setWish(index);
                    next();
                  }}
                />
              </>
            )}
            {step === 2 && (
              <>
                <h1 ref={title} tabIndex={-1}>
                  hangi şehirdesin?
                </h1>
                <Choices
                  options={[
                    ...cities.map((item) => ({
                      id: item,
                      emoji: cityEmoji(item),
                      answer: item,
                      note: upcoming
                        .filter((night) => night.city === item)
                        .map((night) => shortDay(night.dateIso))
                        .join(", "),
                      colour: roles[role].colour,
                    })),
                    {
                      id: elsewhere,
                      emoji: "🌍",
                      answer: "Başka bir şehir",
                      colour: roles[role].colour,
                    },
                  ]}
                  onPick={(index) => {
                    setCity(cities[index] ?? elsewhere);
                    next();
                  }}
                />
              </>
            )}
            {step === 3 && (
              <>
                <h1 ref={title} tabIndex={-1}>
                  kartta ne yazsın?
                </h1>
                <form onSubmit={finish} aria-label="Kart adı">
                  <FormField label="Adın">
                    <input
                      name="card-name"
                      maxLength={cardLimits.name}
                      autoComplete="given-name"
                      required
                      value={name}
                      onChange={(change) => setName(change.target.value)}
                    />
                  </FormField>
                  <FormField label="Ne yapıyorsun? (isteğe bağlı)">
                    <input
                      name="card-job"
                      maxLength={cardLimits.job}
                      autoComplete="off"
                      placeholder="Örneğin mimar"
                      value={job}
                      onChange={(change) => setJob(change.target.value)}
                    />
                  </FormField>
                  <button type="submit" className="cm-go">
                    Kartımı göster <ArrowRight size={20} aria-hidden="true" />
                  </button>
                  <p role="alert">{wrong}</p>
                  <p>Yazdıkların sadece kartının linkinde durur. Linki gönderdiğin herkes görür.</p>
                </form>
              </>
            )}
            {done && (
              <>
                <h1 ref={title} tabIndex={-1}>
                  {roles[role].name}
                </h1>
                <p className="cm-text">{roles[role].text}</p>
                <ShareBar
                  kind="kart"
                  code={cardCode(card)}
                  label="Kartını gönder"
                  text={
                    event
                      ? `Kartımı görüntüle, ${shortDay(event.dateIso)} gecesine beraber gidelim:`
                      : "Kartımı görüntüle, sen de kendininkini yap:"
                  }
                />
                {event ? (
                  <NightOffer event={event} title="Sana uyan gece" why={why} />
                ) : (
                  <Link to="/etkinlikler" className="cm-go">
                    Tüm geceleri gör <ArrowUpRight size={20} aria-hidden="true" />
                  </Link>
                )}
                <button type="button" className="cm-again" onClick={() => setStep(0)}>
                  <RotateCcw size={18} aria-hidden="true" /> Baştan yap
                </button>
              </>
            )}
          </div>
          <div className="cm-card" aria-hidden={!done}>
            <NightCard card={card} playable={done} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

/** What a friend sees after opening the link. */
export function SharedCard({ card }: { card: Card }) {
  const { upcoming } = splitSiteEvents();
  const chosen = upcoming.find((event) => event.id === card.event?.id);
  const offer = chosen ?? upcoming[0];
  const role = roles[card.role];
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home cm" data-done="true">
        <div className="ev-in">
          <div className="cm-side">
            <h1>{card.name} sana kartını attı</h1>
            <p className="cm-text">
              Gecede {role.name}. {role.text}
            </p>
            {offer && (
              <NightOffer event={offer} title={chosen ? "Karttaki gece" : "Sıradaki gece"} />
            )}
            <Link to="/kart" className="cm-go" data-analytics-label="Karttan kartını yap">
              Sen de kartını yap <ArrowRight size={20} aria-hidden="true" />
            </Link>
          </div>
          <div className="cm-card">
            <NightCard card={card} playable />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
