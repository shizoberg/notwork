import * as Dialog from "@radix-ui/react-dialog";
import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Camera,
  ChartNoAxesColumn,
  ChevronDown,
  Code2,
  HeartPulse,
  Megaphone,
  PenTool,
  Rocket,
  Scale,
  Search,
  Sparkles,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import { eventAttendance } from "@/lib/event-attendance";
import type { Member } from "@/lib/networking-api";

const copy = {
  tr: {
    title: "notwork'te kimler var?",
    intro: "Tasarımcı, yazılımcı, girişimci, öğrenci. Aynı odada karşılaşabileceğin insanlar.",
    search: "İsim, meslek veya yetenek ara",
    guest: "Etkinlik katılımcısı",
    room: "Aynı odada buluştuk",
    dots: "14 Temmuz 2026'dan beri. Her nokta o gece kaydolan bir kişi.",
    visits: (nights: number, visits: number) => `${nights} gecede ${visits} katılım`,
    close: "Kapat",
    meet: "Bir sonraki gecede tanış",
    fields: "Alanlar",
    people: (n: number) => `${n} kişi`,
    more: "Daha fazla göster",
    empty: "Bu aramayla eşleşen kimse yok.",
    clear: "Aramayı temizle",
    loading: "Kişiler yükleniyor",
    joinTitle: "Sen de aramıza katıl",
    join: "Ne yaptığını ve kimi aradığını anlat, profilini oluştur. Bir sonraki gecede doğru kişiyle eşleş.",
    joinCta: "Profilini oluştur",
  },
  en: {
    title: "who is in notwork?",
    intro: "Designers, developers, founders, students. The people you could meet in the same room.",
    search: "Search by name, role or skill",
    guest: "Event guest",
    room: "We met in the same room",
    dots: "Since 14 July 2026. Each dot is one person who signed in that night.",
    visits: (nights: number, visits: number) => `${visits} visits over ${nights} nights`,
    close: "Close",
    meet: "Meet at the next event",
    fields: "Fields",
    people: (n: number) => `${n} people`,
    more: "Show more",
    empty: "Nobody matches this search.",
    clear: "Clear search",
    loading: "Loading people",
    joinTitle: "Join us too",
    join: "Create your profile, tell us what you do and who you are looking for, and match with the right person next time.",
    joinCta: "Create your profile",
  },
  de: {
    title: "wer ist bei notwork?",
    intro:
      "Aus Design, Entwicklung, Gründung und Studium: Menschen, denen du im selben Raum begegnen kannst.",
    search: "Name, Rolle oder Fähigkeit suchen",
    guest: "Eventgast",
    room: "Wir waren im selben Raum",
    dots: "Seit dem 14. Juli 2026. Jeder Punkt ist eine Person, die an dem Abend dabei war.",
    visits: (nights: number, visits: number) => `${visits} Besuche an ${nights} Abenden`,
    close: "Schließen",
    meet: "Beim nächsten Event kennenlernen",
    fields: "Fachgebiete",
    people: (n: number) => `${n} Personen`,
    more: "Mehr anzeigen",
    empty: "Niemand passt zu dieser Suche.",
    clear: "Suche zurücksetzen",
    loading: "Personen werden geladen",
    joinTitle: "Komm dazu",
    join: "Erstelle dein Profil, sag uns, was du machst und wen du suchst, und triff beim nächsten Mal die richtige Person.",
    joinCta: "Profil erstellen",
  },
} as const;

const pageSize = 24;
const fieldLook: Record<string, [LucideIcon, string]> = {
  technology: [Code2, "sky"],
  design: [PenTool, "lilac"],
  architecture: [Building2, "sand"],
  content: [Camera, "rose"],
  marketing: [Megaphone, "mint"],
  community: [CalendarDays, "lilac"],
  business: [Rocket, "mint"],
  finance: [ChartNoAxesColumn, "sand"],
  health: [HeartPulse, "rose"],
  people: [UsersRound, "sky"],
  legal: [Scale, "sand"],
  other: [Sparkles, "sky"],
};

type Props = {
  language: "tr" | "en" | "de";
  /** People after search and field filters. */
  people: Member[];
  loading: boolean;
  error: string;
  query: string;
  onQuery: (value: string) => void;
  fields: { id: string; label: string; count: number }[];
  field: string;
  onField: (id: string) => void;
  fieldOf: (member: Member) => string;
  signedIn: boolean;
};

export function NetworkPeople(props: Props) {
  const { language, people, loading, query, field } = props;
  const t = copy[language];
  const [limit, setLimit] = useState(pageSize);
  useEffect(() => setLimit(pageSize), [query, field]);
  const register =
    language === "en" ? "/en/register" : language === "de" ? "/de/registrieren" : "/profil";

  return (
    <>
      <section className="np-top">
        <img className="np-crowd" src="/community/25.jpg" alt="" fetchPriority="high" />
        <div className="ev-in">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
          <SharedNights language={language} />
        </div>
      </section>

      <section className="np-body ev-in">
        <label className="np-search">
          <Search size={20} aria-hidden="true" />
          <span className="sr-only">{t.search}</span>
          <input
            type="search"
            value={query}
            placeholder={t.search}
            autoComplete="off"
            onChange={(event) => props.onQuery(event.target.value)}
          />
        </label>
        <div className="np-fields" role="group" aria-label={t.fields}>
          {props.fields.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={field === item.id}
              onClick={() => props.onField(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="np-count">
          <span role="status">{loading ? t.loading : t.people(people.length)}</span>
        </div>
        {props.error && <p role="alert">{props.error}</p>}
        {!loading && !props.error && people.length === 0 && (
          <p className="np-empty">
            {t.empty}{" "}
            <button type="button" onClick={() => props.onQuery("")}>
              {t.clear}
            </button>
          </p>
        )}
        <ul className="np-grid" aria-busy={loading}>
          {loading
            ? Array.from({ length: 8 }, (_, index) => (
                <li key={index} className="np-wait" aria-hidden="true" />
              ))
            : people.slice(0, limit).map((member) => (
                <li key={member.id}>
                  <PersonCard member={member} field={props.fieldOf(member)} language={language} />
                </li>
              ))}
        </ul>
        {!loading && people.length > limit && (
          <button type="button" className="np-more" onClick={() => setLimit((n) => n + pageSize)}>
            {t.more}
          </button>
        )}
      </section>

      {!props.signedIn && (
        <section className="np-join">
          <div className="ev-in">
            <h2>
              <RevealText text={t.joinTitle} effect="rise" />
            </h2>
            <p>{t.join}</p>
            <Link to={register} search={language === "tr" ? { mode: "register" } : {}}>
              {t.joinCta} <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
    </>
  );
}

/** One dot per person, filled row by row, so the drawing holds exactly `people` dots. */
function PeopleDots({ people, id }: { people: number; id: string }) {
  const perRow = 15;
  const step = 12;
  const full = Math.floor(people / perRow);
  const rest = people % perRow;
  return (
    <svg
      viewBox={`0 0 ${perRow * step} ${Math.ceil(people / perRow) * step}`}
      className="np-dots"
      aria-hidden="true"
    >
      <pattern id={id} width={step} height={step} patternUnits="userSpaceOnUse">
        <circle cx={step / 2} cy={step / 2} r="4" />
      </pattern>
      <rect width={perRow * step} height={full * step} fill={`url(#${id})`} />
      <rect y={full * step} width={rest * step} height={step} fill={`url(#${id})`} />
    </svg>
  );
}

/** Attendance stays folded: one line first, a drawing of people per night when opened. */
function SharedNights({ language }: { language: Props["language"] }) {
  const t = copy[language];
  const visits = eventAttendance.reduce((sum, event) => sum + event.people, 0);
  const day = new Intl.DateTimeFormat(language, { day: "numeric", month: "long", timeZone: "UTC" });
  const cityName = (city: string) =>
    city !== "Münih" || language === "tr" ? city : language === "de" ? "München" : "Munich";
  return (
    <details className="np-nights">
      <summary>
        <span>
          <strong>{t.room}</strong>
          {t.visits(eventAttendance.length, visits)}
        </span>
        <ChevronDown aria-hidden="true" />
      </summary>
      <p>{t.dots}</p>
      <ol>
        {eventAttendance.map((event) => (
          <li key={event.dateIso}>
            <PeopleDots people={event.people} id={`dots-${event.dateIso}`} />
            <strong>{day.format(new Date(event.dateIso))}</strong>
            <span>
              {cityName(event.city)}, {t.people(event.people)}
            </span>
          </li>
        ))}
      </ol>
    </details>
  );
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join("")
    .toLocaleLowerCase("tr");

function PersonCard({
  member,
  field,
  language,
}: {
  member: Member;
  field: string;
  language: Props["language"];
}) {
  const [broken, setBroken] = useState(false);
  const t = copy[language];
  const [Icon, tone] = fieldLook[field] ?? fieldLook.other;
  const photo = broken ? undefined : member.photoUrl;
  const heading = member.name ? member.name.toLocaleLowerCase("tr") : member.title;
  const art = photo ? (
    <img src={photo} alt="" loading="lazy" decoding="async" onError={() => setBroken(true)} />
  ) : member.name ? (
    <b className="np-initials" aria-hidden="true">
      {initialsOf(member.name)}
    </b>
  ) : (
    <Icon className="np-sign" aria-hidden="true" />
  );
  return (
    <Dialog.Root>
      <Dialog.Trigger
        className="np-card"
        data-tone={tone}
        data-photo={photo ? "" : undefined}
        data-guest={member.name ? undefined : ""}
      >
        {art}
        <span className="np-text">
          <strong>{heading}</strong>
          <span>{member.name ? member.title : t.guest}</span>
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="np-shade" />
        <Dialog.Content className="np-sheet" aria-describedby={undefined}>
          <div className="np-sheet-art" data-tone={tone}>
            {art}
          </div>
          <div className="np-sheet-text">
            <Dialog.Title>{heading}</Dialog.Title>
            <p>{member.name ? member.title : t.guest}</p>
            {member.skills.length > 0 && (
              <ul>
                {member.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            )}
            <Link
              to={
                language === "en" ? "/en/events" : language === "de" ? "/de/events" : "/etkinlikler"
              }
            >
              {t.meet} <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          </div>
          <Dialog.Close className="np-close" aria-label={t.close}>
            <X size={24} aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
