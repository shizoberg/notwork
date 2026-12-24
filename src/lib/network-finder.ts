/** Ranks people against a free-text introduction. Runs in the browser: the text is never sent. */
export type FinderPerson = {
  id: string;
  name: string;
  title: string;
  skills: string[];
  photoUrl?: string;
};
export type FinderResult<T> = { person: T; why: string };

const plain = (value: string) =>
  value
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ı/g, "i");
const wordsOf = (value: string) =>
  plain(value)
    .split(/[^\p{L}\p{N}+#]+/u)
    .filter(Boolean);

// Word beginnings that mean the same line of work. Entries up to three letters match whole words.
const concepts: { label: string; words: string[] }[] = [
  {
    label: "yazılım",
    words: [
      "yazilim",
      "developer",
      "software",
      "frontend",
      "backend",
      "fullstack",
      "full stack",
      "kodla",
      "programla",
      "programci",
      "mobil uygulama",
      "react",
      "flutter",
      "nodejs",
      "java",
      "sql",
      "web gelistir",
      "bilgisayar muh",
    ],
  },
  {
    label: "yapay zeka ve veri",
    words: ["yapay zeka", "ai", "data", "veri", "python", "makine ogren", "otomasyon"],
  },
  {
    label: "tasarım",
    words: [
      "tasarimci",
      "grafik",
      "designer",
      "design",
      "ui",
      "ux",
      "figma",
      "illustr",
      "logo",
      "tipograf",
      "tasarim",
    ],
  },
  { label: "mimarlık", words: ["mimar", "icmimar", "dekorasyon"] },
  { label: "inşaat", words: ["insaat", "muteahhit"] },
  {
    label: "fotoğraf ve video",
    words: [
      "fotograf",
      "video",
      "kurgu",
      "kamera",
      "cekim",
      "yonetmen",
      "produksiyon",
      "drone",
      "montaj",
    ],
  },
  { label: "içerik", words: ["icerik", "influencer", "yazar", "metin yaz", "editor", "podcast"] },
  {
    label: "müzik ve sahne",
    words: ["muzik", "muzisyen", "dj", "sahne", "sarki", "piyan", "gitar", "tiyatro", "oyuncu"],
  },
  {
    label: "pazarlama",
    words: ["pazarlama", "marketing", "reklam", "growth", "seo", "ppc", "sosyal medya", "marka"],
  },
  { label: "satış", words: ["satis", "sales", "ihracat", "ticaret", "export"] },
  {
    label: "finans",
    words: ["finans", "yatirim", "investor", "muhasebe", "butce", "ekonomi", "sermaye"],
  },
  {
    label: "girişim",
    words: ["girisim", "startup", "start up", "kurucu", "founder", "co founder"],
  },
  { label: "hukuk", words: ["hukuk", "avukat", "sozlesme", "kvkk"] },
  {
    label: "sağlık",
    words: [
      "saglik",
      "doktor",
      "hekim",
      "diyet",
      "beslenme",
      "fizyoterap",
      "hemsire",
      "eczac",
      "dis hekim",
    ],
  },
  { label: "psikoloji", words: ["psikolo", "terapi", "terapist"] },
  { label: "insan kaynakları", words: ["insan kaynak", "ise alim", "recruit", "ik", "hr"] },
  {
    label: "eğitim ve mentorluk",
    words: ["egitim", "egitmen", "ogretmen", "mentor", "koc", "kocluk", "akadem"],
  },
  {
    label: "etkinlik ve topluluk",
    words: ["etkinlik", "organizasyon", "event", "topluluk", "community"],
  },
  {
    label: "yeme içme",
    words: [
      "restoran",
      "restaurant",
      "cafe",
      "kafe",
      "kahve",
      "sef",
      "yemek",
      "gastronom",
      "mutfak",
    ],
  },
  { label: "e-ticaret", words: ["e ticaret", "eticaret", "shopify", "amazon", "trendyol"] },
  { label: "moda", words: ["moda", "tekstil", "stilist", "giyim"] },
  { label: "turizm", words: ["turizm", "seyahat", "otel", "rehber"] },
  {
    label: "mühendislik",
    words: ["muhendis", "elektronik", "donanim", "gomulu", "endustri", "makine muh"],
  },
  {
    label: "proje yönetimi",
    words: ["proje yonet", "project manage", "product manager", "agile", "urun yonet"],
  },
  { label: "emlak", words: ["emlak", "gayrimenkul"] },
];

const wanted =
  /\b(ariyor\w*|arayan\w*|istiyor\w*|isterim|lazim|ihtiyac\w*|tanismak|bulmak|bulmam|gerek\w*|olsa)\b/;
// Everyday words and the goals people picked at sign-up say nothing about what someone does.
const empty = new Set(
  "arayan ariyorum ariyoruz istiyorum istiyoruz isterim lazim ihtiyacim tanismak bulmak merhaba selam benim bana beni icin gibi olan olarak kadar daha cok yeni biri birini birisi kisi kisiler insan insanlar insanlarla ile birlikte calisiyorum calisan yapiyorum yapan ilgileniyorum kuruyorum actim aciyorum gelistiriyorum uzman uzmani yonetici sirket sirketi alaninda konusunda destek yardim ortak ortagi networking network notwork fikir musteri ekip isim isimle hayat istanbul izmir ankara".split(
    " ",
  ),
);
const goals = new Set(
  "networking network notwork uyesi mentor fikir is musteri yatirim ekip".split(" "),
);

/** What someone does: their title, or their skills when the title is only a sign-up goal. */
export const workOf = (person: FinderPerson) =>
  wordsOf(person.title).every((word) => goals.has(word))
    ? person.skills.slice(0, 2).join(", ")
    : person.title;

const has = (words: string[], entry: string) => {
  const parts = entry.split(" ");
  return words.some((_, at) =>
    parts.every((part, offset) => {
      const word = words[at + offset];
      if (word === undefined) return false;
      return part.length <= 3 ? word === part : word.startsWith(part);
    }),
  );
};

type Need = { label?: string; words: string[]; weight: number };

function needsIn(text: string): Need[] {
  const clauses = plain(text)
    .split(/[.!?;,\n]+|(?<=(?:yorum|yoruz|yim|yum|dim|tim)\s+)(?:ve|ama|fakat)\s+/)
    .filter((clause) => clause.trim());
  const needs = new Map<string, Need>();
  const add = (key: string, need: Need) => {
    if (need.weight > (needs.get(key)?.weight ?? 0)) needs.set(key, need);
  };
  for (const clause of clauses) {
    const words = wordsOf(clause);
    const weight = wanted.test(clause) ? 4 : 1;
    const covered = new Set<string>();
    for (const concept of concepts)
      if (concept.words.some((entry) => has(words, entry))) {
        add(concept.label, { ...concept, weight });
        for (const word of words)
          if (concept.words.some((entry) => entry.split(" ").some((part) => has([word], part))))
            covered.add(word);
      }
    for (const word of words)
      if (word.length > 3 && !covered.has(word) && !empty.has(word) && !wanted.test(word))
        add(word, { words: [word.slice(0, Math.max(4, Math.min(6, word.length - 1)))], weight });
  }
  return [...needs.values()];
}

export function findPeople<T extends FinderPerson>(
  text: string,
  people: T[],
  limit = 6,
): FinderResult<T>[] {
  const needs = needsIn(text);
  if (!needs.length) return [];
  const names = new Set<string>();
  const rows = people
    .filter((person) => {
      const name = plain(person.name).trim();
      if (!name || names.has(name)) return false;
      names.add(name);
      return true;
    })
    .map((person) => {
      const title = wordsOf(person.title);
      return {
        person,
        title: title.every((word) => goals.has(word)) ? [] : title,
        skills: person.skills.map((skill) => ({ skill, words: wordsOf(skill) })),
      };
    });
  const scores = rows.map(() => ({ score: 0, best: 0, why: "" }));
  for (const need of needs) {
    const hits = rows.map((row) => {
      const inTitle = need.words.some((entry) => has(row.title, entry));
      const skill = row.skills.find(({ words }) => need.words.some((entry) => has(words, entry)));
      return { points: (inTitle ? 2 : 0) + (skill ? 1 : 0), why: need.label ?? skill?.skill };
    });
    const count = hits.filter((hit) => hit.points).length;
    if (!count) continue;
    // Something few people do says more than something half the list does.
    const rarity = Math.log(1 + rows.length / count);
    hits.forEach((hit, index) => {
      if (!hit.points) return;
      const gain = hit.points * need.weight * rarity;
      const total = scores[index];
      total.score += gain;
      if (gain > total.best) {
        total.best = gain;
        total.why = hit.why ?? rows[index].person.title;
      }
    });
  }
  return rows
    .map((row, index) => ({ person: row.person, ...scores[index] }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || Number(!!b.person.photoUrl) - Number(!!a.person.photoUrl))
    .slice(0, limit)
    .map(({ person, why }) => ({ person, why }));
}
