import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  BadgeCheck,
  Building2,
  CalendarDays,
  Camera,
  ChartNoAxesColumn,
  Code2,
  HeartPulse,
  Megaphone,
  PenTool,
  Rocket,
  Scale,
  Search,
  Sparkles,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import { eventAttendance } from "@/lib/event-attendance";
import type { Member } from "@/lib/networking-api";

const copy = {
  tr: {
    title: "notwork'te kimler var?",
    intro: "Aynı salonda karşılaşabileceğin insanlar ve bugüne kadar geldikleri geceler.",
    search: "İsim, meslek veya yetenek ara",
    nights: "Hangi geceye kaç kişi geldi?",
    nightsNote: "14 Temmuz 2026'dan bu yana. Sayılar etkinlik günü kayıtlarından.",
    guest: "Etkinlik katılımcısı",
    fields: "Alanlar",
    members: "NTW üyeleri",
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
    intro: "The people you could meet in the same room, and the nights they came to.",
    search: "Search by name, role or skill",
    nights: "How many people came?",
    nightsNote: "Since 14 July 2026, based on registrations on the day.",
    guest: "Event guest",
    fields: "Fields",
    members: "NTW members",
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
      "Die Menschen, denen du im selben Raum begegnen kannst, und die Abende, an denen sie da waren.",
    search: "Name, Rolle oder Fähigkeit suchen",
    nights: "Wie viele waren da?",
    nightsNote: "Seit dem 14. Juli 2026, laut Anmeldungen am Veranstaltungstag.",
    guest: "Eventgast",
    fields: "Fachgebiete",
    members: "NTW-Mitglieder",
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
  onlyMembers: boolean;
  onOnlyMembers: (value: boolean) => void;
  fieldOf: (member: Member) => string;
  signedIn: boolean;
};

export function NetworkPeople(props: Props) {
  const { language, people, loading, query, field, onlyMembers } = props;
  const t = copy[language];
  const [limit, setLimit] = useState(pageSize);
  useEffect(() => setLimit(pageSize), [query, field, onlyMembers]);
  const register =
    language === "en" ? "/en/register" : language === "de" ? "/de/registrieren" : "/profil";

  return (
    <>
      <section className="np-top">
        <div className="ev-in">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
      </section>

      <EventNights language={language} />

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
          <label>
            <input
              type="checkbox"
              checked={onlyMembers}
              onChange={(event) => props.onOnlyMembers(event.target.checked)}
            />
            {t.members}
          </label>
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

/** Attendance per night, newest first, as bars on one shared scale. */
function EventNights({ language }: { language: Props["language"] }) {
  const t = copy[language];
  const most = Math.max(...eventAttendance.map((event) => event.people));
  const day = new Intl.DateTimeFormat(language, { day: "numeric", month: "long", timeZone: "UTC" });
  return (
    <section className="np-nights ev-in">
      <h2>{t.nights}</h2>
      <p>{t.nightsNote}</p>
      <ol>
        {eventAttendance.map((event) => (
          <li key={event.dateIso}>
            <span className="np-night">
              <strong>{day.format(new Date(event.dateIso))}</strong>
              <span>
                {event.title},{" "}
                {language === "de" && event.city === "Münih"
                  ? "München"
                  : language === "en" && event.city === "Münih"
                    ? "Munich"
                    : event.city}
              </span>
            </span>
            <span className="np-bar" aria-hidden="true">
              <i style={{ width: `${(event.people / most) * 100}%` }} />
            </span>
            <b>{t.people(event.people)}</b>
          </li>
        ))}
      </ol>
    </section>
  );
}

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
  const body = (
    <>
      {member.photoUrl && !broken ? (
        <img src={member.photoUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
      ) : (
        <Icon aria-hidden="true" />
      )}
      <strong>
        {member.name || t.guest}
        {member.name && member.verifiedMember && <BadgeCheck aria-label={t.members} />}
      </strong>
      <span className="np-role">{member.title}</span>
      {member.skills.length > 0 && <span>{member.skills.join(", ")}</span>}
    </>
  );
  if (!member.username)
    return (
      <div className="np-card" data-tone={tone}>
        {body}
      </div>
    );
  return (
    <Link
      className="np-card"
      data-tone={tone}
      to={
        language === "en"
          ? "/en/u/$username"
          : language === "de"
            ? "/de/u/$username"
            : "/u/$username"
      }
      params={{ username: member.username }}
    >
      {body}
    </Link>
  );
}
