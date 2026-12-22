import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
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
import type { Member } from "@/lib/networking-api";

const copy = {
  tr: {
    title: "notwork'te kimler var?",
    intro: "Aynı salonda karşılaşabileceğin insanlar ne yapıyor? İsimleri geceye saklıyoruz.",
    search: "Meslek veya yetenek ara",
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
    intro:
      "What do the people you could meet in the same room do? We save the names for the night.",
    search: "Search by role or skill",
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
      "Was machen die Menschen, denen du im selben Raum begegnen kannst? Die Namen erfährst du am Abend.",
    search: "Rolle oder Fähigkeit suchen",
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
                  <PersonCard member={member} field={props.fieldOf(member)} />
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

/** What someone does; the list the page receives has no names. */
function PersonCard({ member, field }: { member: Member; field: string }) {
  const [Icon, tone] = fieldLook[field] ?? fieldLook.other;
  return (
    <div className="np-card" data-tone={tone}>
      <Icon aria-hidden="true" />
      <strong>{member.title}</strong>
      {member.skills.length > 0 && <span>{member.skills.join(", ")}</span>}
    </div>
  );
}
