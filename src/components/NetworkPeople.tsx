import * as Dialog from "@radix-ui/react-dialog";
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
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import type { Member } from "@/lib/networking-api";

const copy = {
  tr: {
    title: "notwork'te kimler var?",
    intro: "Tasarımcı, yazılımcı, girişimci, öğrenci. Aynı odada karşılaşabileceğin insanlar.",
    search: "İsim, meslek veya yetenek ara",
    guest: "Etkinlik katılımcısı",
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
  /** People with a photo, shown at the top of the page. */
  faces: Member[];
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
        <div className="ev-in">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
        </div>
        <ul className="np-faces" aria-busy={loading}>
          {loading
            ? Array.from({ length: 6 }, (_, index) => <li key={index} aria-hidden="true" />)
            : props.faces.map((member) => (
                <li key={member.id}>
                  <Person member={member} field={props.fieldOf(member)} language={language} face />
                </li>
              ))}
        </ul>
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
        <p className="sr-only" role="status">
          {loading ? t.loading : t.people(people.length)}
        </p>
        {props.error && <p role="alert">{props.error}</p>}
        {!loading && !props.error && people.length === 0 && (
          <p className="np-empty">
            {t.empty}{" "}
            <button type="button" onClick={() => props.onQuery("")}>
              {t.clear}
            </button>
          </p>
        )}
        <ul className="np-list" aria-busy={loading}>
          {loading
            ? Array.from({ length: 9 }, (_, index) => (
                <li key={index} className="np-wait" aria-hidden="true" />
              ))
            : people.slice(0, limit).map((member) => (
                <li key={member.id}>
                  <Person member={member} field={props.fieldOf(member)} language={language} />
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

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join("")
    .toLocaleLowerCase("tr");

/** Opens the same detail sheet from a photo at the top or from a plain row in the list. */
function Person({
  member,
  field,
  language,
  face = false,
}: {
  member: Member;
  field: string;
  language: Props["language"];
  face?: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const t = copy[language];
  const [Icon, tone] = fieldLook[field] ?? fieldLook.other;
  const heading = member.name ? member.name.toLocaleLowerCase("tr") : member.title;
  const detail = member.name ? member.title : t.guest;
  const art =
    member.photoUrl && !broken ? (
      <img
        src={member.photoUrl}
        alt=""
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
      />
    ) : member.name ? (
      <b aria-hidden="true">{initialsOf(member.name)}</b>
    ) : (
      <Icon aria-hidden="true" />
    );
  return (
    <Dialog.Root>
      <Dialog.Trigger className={face ? "np-face" : "np-row"}>
        <span className="np-art" data-tone={tone}>
          {art}
        </span>
        <span className="np-text">
          <strong>{face ? heading : member.name || member.title}</strong>
          <span>{detail}</span>
        </span>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="np-shade" />
        <Dialog.Content className="np-sheet" aria-describedby={undefined}>
          <div className="np-art np-sheet-art" data-tone={tone}>
            {art}
          </div>
          <div className="np-sheet-text">
            <Dialog.Title>{heading}</Dialog.Title>
            <p>{detail}</p>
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
