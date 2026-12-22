import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BadgeCheck, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import type { Member } from "@/lib/networking-api";

const copy = {
  tr: {
    title: "notwork'te kimler var?",
    intro:
      "Aynı salonda karşılaşabileceğin insanlar. Ne yaptıklarına bak, tanışmak istediğini bul.",
    search: "İsim, meslek veya yetenek ara",
    fields: "Alanlar",
    members: "NTW üyeleri",
    people: (n: number) => `${n} kişi`,
    more: "Daha fazla göster",
    verified: "Doğrulanmış NTW üyesi",
    own: "Profilini düzenle",
    empty: "Bu aramayla eşleşen kimse yok.",
    clear: "Aramayı temizle",
    loading: "Kişiler yükleniyor",
    joinTitle: "Sen de burada görün",
    join: "19 Aralık İzmir'de veya 14 Aralık Ankara'da aramızdaysan profilini oluştur, tanıştığın insanlar seni bulsun.",
    joinCta: "Profilini oluştur",
  },
  en: {
    title: "who is in notwork?",
    intro:
      "People you could meet in the same room. See what they do and find who you want to meet.",
    search: "Search by name, role or skill",
    fields: "Fields",
    members: "NTW members",
    people: (n: number) => `${n} people`,
    more: "Show more",
    verified: "Verified NTW member",
    own: "Edit your profile",
    empty: "Nobody matches this search.",
    clear: "Clear search",
    loading: "Loading people",
    joinTitle: "Be seen here too",
    join: "If you joined one of our events, create your profile so the people you met can find you.",
    joinCta: "Create your profile",
  },
  de: {
    title: "wer ist bei notwork?",
    intro:
      "Menschen, denen du im selben Raum begegnen kannst. Sieh, was sie machen, und finde deinen Kontakt.",
    search: "Name, Rolle oder Fähigkeit suchen",
    fields: "Fachgebiete",
    members: "NTW-Mitglieder",
    people: (n: number) => `${n} Personen`,
    more: "Mehr anzeigen",
    verified: "Verifiziertes NTW-Mitglied",
    own: "Profil bearbeiten",
    empty: "Niemand passt zu dieser Suche.",
    clear: "Suche zurücksetzen",
    loading: "Personen werden geladen",
    joinTitle: "Zeig dich auch hier",
    join: "Warst du bei einem Event dabei? Erstelle dein Profil, damit dich deine neuen Kontakte finden.",
    joinCta: "Profil erstellen",
  },
} as const;

const pageSize = 24;
const tones = ["mint", "lilac", "ink", "rose", "sky"];
const toneOf = (name: string) =>
  tones[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % tones.length];
const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toLocaleUpperCase("tr");

type Props = {
  language: "tr" | "en" | "de";
  /** People after search and field filters. */
  people: Member[];
  /** Everyone, for the faces in the header. */
  all: Member[];
  loading: boolean;
  error: string;
  query: string;
  onQuery: (value: string) => void;
  fields: { id: string; label: string; count: number }[];
  field: string;
  onField: (id: string) => void;
  onlyMembers: boolean;
  onOnlyMembers: (value: boolean) => void;
  isVerified: (member: Member) => boolean;
  ownUsername: string;
};

export function NetworkPeople(props: Props) {
  const { language, people, loading, query, field, onlyMembers } = props;
  const t = copy[language];
  const [limit, setLimit] = useState(pageSize);
  useEffect(() => setLimit(pageSize), [query, field, onlyMembers]);
  const faces = props.all.filter((member) => member.photoUrl).slice(0, 9);
  const register =
    language === "en" ? "/en/register" : language === "de" ? "/de/registrieren" : "/profil";

  return (
    <>
      <section className="np-top">
        <div className="ev-in">
          <h1>{t.title}</h1>
          <p>{t.intro}</p>
          <div className="np-faces" aria-hidden="true">
            {faces.map((member) => (
              <img
                key={member.id}
                src={member.photoUrl}
                alt=""
                onError={(event) => event.currentTarget.remove()}
              />
            ))}
            {props.all.length > faces.length && <span>{props.all.length}</span>}
          </div>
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
                  <PersonCard
                    member={member}
                    language={language}
                    verified={props.isVerified(member)}
                    own={member.username !== "" && member.username === props.ownUsername}
                  />
                </li>
              ))}
        </ul>
        {!loading && people.length > limit && (
          <button type="button" className="np-more" onClick={() => setLimit((n) => n + pageSize)}>
            {t.more}
          </button>
        )}
      </section>

      {!props.ownUsername && (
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

function PersonCard({
  member,
  language,
  verified,
  own,
}: {
  member: Member;
  language: Props["language"];
  verified: boolean;
  own: boolean;
}) {
  const [broken, setBroken] = useState(false);
  const t = copy[language];
  const body = (
    <>
      <span className="np-photo" data-tone={toneOf(member.name)}>
        {member.photoUrl && !broken ? (
          <img src={member.photoUrl} alt="" loading="lazy" onError={() => setBroken(true)} />
        ) : (
          <b aria-hidden="true">{initialsOf(member.name)}</b>
        )}
      </span>
      <strong>
        {member.name}
        {verified && <BadgeCheck size={18} aria-label={t.verified} />}
      </strong>
      <span className="np-role">{member.title}</span>
      {own ? (
        <span className="np-own">{t.own}</span>
      ) : (
        member.skills.length > 0 && (
          <span className="np-skills">{member.skills.slice(0, 3).join(", ")}</span>
        )
      )}
    </>
  );
  if (own)
    return (
      <Link
        className="np-card"
        to={language === "en" ? "/en/profile" : language === "de" ? "/de/profil" : "/profil"}
      >
        {body}
      </Link>
    );
  if (!member.username) return <div className="np-card">{body}</div>;
  return (
    <Link
      className="np-card"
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
