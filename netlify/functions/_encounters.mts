import { atomicState, readAtomicState } from "./_atomic-state.mjs";
import { randomUUID } from "node:crypto";
import { notifyParticipants } from "./_telegram.mjs";
class InputError extends Error {}
type PublicCard = { publicCode?: string; jobTitle?: string; intro?: string };
type Person = PublicCard & {
  id: string;
  name: string;
  need: string;
  offer: string;
  interest: string;
  joinedAt?: number;
};
type Point = { name: string; info: string; capacity: number; active: boolean };
type Note = { author?: string; name: string; kind: string; text: string; at: number };
type Seat = {
  formedAt?: number;
  cards?: Record<string, { text: string; share: boolean }[]>;
  project?: string[];
  cafe?: boolean;
  pictures?: Record<string, string>;
  duties?: Record<string, string>;
  prompts?: Record<string, string[]>;
  writer?: string;
  version?: number;
  pitch?: string;
  comment?: string;
  left?: string[];
  accepted?: string[];
  scores?: Record<string, number[]>;
  point?: Point;
  task?: number;
  roles?: number[];
  swaps?: number;
  arrivalSeconds?: Record<string, number>;
  number: number;
  ids: string[];
  topic: string;
  arrived: string[];
  solution: string;
  ratings: Record<string, number>;
};
type Answer = {
  id: string;
  group: string;
  from: string;
  to: string;
  question: string;
  text: string;
  visible: boolean;
};
function initial() {
  return {
    guided: 0,
    theme: "",
    cafe: false,
    challenge: "",
    ideal: 4,
    points: [] as Point[],
    poll: "",
    votes: {} as Record<string, string>,
    first: 0,
    revision: 0,
    workshopRound: 0,
    mode: "manual",
    contexts: [] as string[],
    next: [] as Seat[],
    names: Array.from({ length: 15 }, (_, i) => "Masa " + String(i + 1).padStart(2, "0")),
    questions: [
      "Son zamanlarda seni en çok heyecanlandıran fikir ne?",
      "Bu yıl hangi konuda destek arıyorsun?",
      "Birine öğretebileceğin bir şey ne?",
    ],
    people: [] as Person[],
    answers: [] as Answer[],
    rounds: [] as { started: number; tables: Seat[] }[],
    // Automatic Five: once `threshold` people joined, project teams form by themselves.
    auto: null as null | { threshold: number; theme: string; challenge: string },
  };
}
type State = ReturnType<typeof initial>;
const words = (s: string) =>
  new Set(
    s
      .toLocaleLowerCase("tr")
      .match(/[\p{L}\d]{3,}/gu)
      ?.filter(
        (w) =>
          !["bir", "için", "ile", "nasıl", "çok", "ben", "istiyorum", "var", "olan"].includes(w),
      )
      .map((w) => w.slice(0, 5)),
  );
const overlap = (a: Set<string>, b: Set<string>) => Array.from(a).filter((w) => b.has(w)).length;
// Starts the Five project round (cafe teams with tasks) for everyone who joined.
function startFive(s: State, theme: string, challenge: string) {
  s.cafe = true;
  s.theme = theme;
  s.challenge = challenge;
  s.guided = 3;
  s.workshopRound = 1;
  const tables = distribute(s);
  for (const t of tables) {
    t.task = 1;
    t.cafe = true;
  }
  s.rounds.push({ started: Date.now(), tables });
  s.mode = "active";
  s.auto = null;
}
// Late arrivals during the project round: every 3+ waiting people become a new team.
function fillFiveTeams(s: State, last: RoundState) {
  const pool = waitingPeople(s, last);
  const ideal = s.ideal || 4;
  while (pool.length >= 3) {
    const size = pool.length >= ideal ? ideal : pool.length;
    const group = pool.splice(0, size);
    const [next] = distribute({ ...s, workshopRound: 1, ideal: size, points: [], people: group });
    const load = (p: Point) =>
      last.tables
        .filter((t) => t.point?.name === p.name)
        .reduce((n, t) => n + t.ids.length - (t.left?.length || 0), 0);
    const points = s.points
      .filter((p) => p.active && (!p.capacity || load(p) + size <= p.capacity))
      .sort((a, b) => load(a) - load(b));
    next.point = points[0];
    next.number = last.tables.length + 1;
    next.task = 1;
    next.cafe = s.cafe;
    next.formedAt = Date.now();
    last.tables.push(next);
  }
  // One or two people who waited 90 s join the smallest team that is still working.
  for (const person of pool) {
    if (Date.now() - (person.joinedAt || 0) < 90000) continue;
    const open = last.tables
      .filter((t) => t.task != null && !t.solution && t.ids.length - (t.left?.length || 0) < 6)
      .sort((a, b) => a.ids.length - (a.left?.length || 0) - (b.ids.length - (b.left?.length || 0)));
    if (open[0]) open[0].ids.push(person.id);
  }
}
function distribute(s: State, anchor = false) {
  const capacity = s.workshopRound ? 4 : 5;
  const pool = s.people.slice(),
    tables: Seat[] = [];
  if (pool.length < 2 || (!s.workshopRound && pool.length > s.names.length * capacity))
    throw new InputError("En az 2 kişi gerekli. Kapasite için gerekirse masa ekle.");
  const n = s.workshopRound
    ? Math.max(1, Math.round(pool.length / (s.ideal || 4)))
    : Math.ceil(pool.length / capacity);
  const points = (s.points || []).filter((p) => p.active).map((p) => ({ p, used: 0 }));
  const previousTables = s.rounds.at(-1)?.tables || [];
  const fixed = Array.from({ length: n }, (_, i) =>
    anchor
      ? (previousTables[i]?.ids || []).filter((id) => pool.some((p) => p.id === id)).slice(-2)
      : [],
  );
  const reserved = new Set(fixed.flat());
  const features = new Map(
    pool.map((p) => [p.id, [words(p.need), words(p.offer), words(p.interest)]]),
  );
  const previous = new Map(
    s.rounds.flatMap((r) =>
      r.tables.flatMap((t) => t.ids.flatMap((a) => t.ids.map((b) => [a + ":" + b, true] as const))),
    ),
  );
  for (let i = 0; i < n; i++) {
    const size = Math.ceil(pool.length / (n - i)),
      group = fixed[i].map(
        (id) =>
          pool.splice(
            pool.findIndex((p) => p.id === id),
            1,
          )[0],
      );
    if (!group.length) {
      const free = pool.filter((p) => !reserved.has(p.id));
      const first = free[(s.rounds.length * 2) % free.length];
      group.push(pool.splice(pool.indexOf(first), 1)[0]);
    }
    const seed = group[0];
    while (group.length < size) {
      let best = 0,
        max = -Infinity;
      pool.forEach((p, j) => {
        if (reserved.has(p.id)) return;
        const [need, offer, interest] = features.get(p.id)!;
        const score = group.reduce((v, m) => {
          const [a, b, c] = features.get(m.id)!;
          return (
            v +
            5 * (overlap(a, offer) + overlap(b, need)) +
            2 * overlap(c, interest) +
            overlap(a, need) +
            overlap(a, interest) -
            (previous.has(m.id + ":" + p.id) ? 12 : 0)
          );
        }, 0);
        if (score > max) {
          best = j;
          max = score;
        }
      });
      group.push(pool.splice(best, 1)[0]);
    }
    const old = group.map((p) => previousTables.find((t) => t.ids.includes(p.id)));
    const tags = [
      /problem|çöz|sorun|müşteri/,
      /fikir|ürün|girişim|tasarım/,
      /destek|işbirliği|ortak|mentor/,
      /yapay|teknoloji|yazılım/,
      /sosyal|hobi|sanat|topluluk/,
      /proje|izmir|bütçe/,
    ];
    const scores = tags.map(
      (tag, j) =>
        group.filter((p) =>
          tag.test([p.need, p.offer, p.interest].join(" ").toLocaleLowerCase("tr")),
        ).length -
        old.filter((t) => t?.task === j).length * 3 -
        tables.filter((t) => t.task === j).length * 2,
    );
    const task = scores.indexOf(Math.max(...scores));
    const choices = [0, 1, 2, 3].map((k) => group.map((_, j) => (j + k + i + s.rounds.length) % 4));
    const repeats = (r: number[]) =>
      r.filter((v, j) => old[j]?.roles?.[old[j]!.ids.indexOf(group[j].id)] === v).length;
    const roles = choices.sort((a, b) => repeats(a) - repeats(b))[0];
    let point: Point | undefined;
    if (s.workshopRound && s.points?.length) {
      const slot = points
        .filter((x) => !x.p.capacity || x.used + size <= x.p.capacity)
        .sort(
          (a, b) => a.used - b.used || (a.p.capacity || Infinity) - (b.p.capacity || Infinity),
        )[0];
      if (!slot)
        throw new InputError(
          "Aktif noktaların kapasitesi gruplara yetmiyor. Kapasiteyi artır veya sınırsız yap.",
        );
      slot.used += size;
      point = slot.p;
    }
    tables.push({
      point,
      ...(s.workshopRound ? { task, roles, swaps: 0 } : {}),
      number: i + 1,
      topic: seed.need,
      ids: group.map((p) => p.id),
      arrived: [],
      solution: "",
      ratings: {},
    });
  }
  return tables;
}
type RoundState = State["rounds"][number];
function waitingPeople(s: State, last: RoundState) {
  const active = new Set(last.tables.flatMap((t) => t.ids.filter((id) => !t.left?.includes(id))));
  return s.people.filter((p) => !active.has(p.id));
}
function fillWaiting(s: State, last: RoundState) {
  const pool = waitingPeople(s, last);
  while (pool.length >= 3) {
    let best: number[] | undefined,
      score = -Infinity;
    const a = pool[0];
    for (let j = 1; j < pool.length - 1; j++)
      for (let k = j + 1; k < pool.length; k++) {
        const b = pool[j],
          c = pool[k];
        if (last.tables.some((t) => [a, b, c].every((p) => t.ids.includes(p.id)))) continue;
        const rank = [
          [a, b],
          [a, c],
          [b, c],
        ].reduce(
          (v, [p, q]) =>
            v +
            5 * (overlap(words(p.need), words(q.offer)) + overlap(words(q.need), words(p.offer))) +
            2 * overlap(words(p.interest), words(q.interest)) -
            (last.tables.some((t) => t.ids.includes(p.id) && t.ids.includes(q.id)) ? 12 : 0),
          0,
        );
        if (rank > score) {
          score = rank;
          best = [0, j, k];
        }
      }
    if (!best) return;
    const group = best.map((i) => pool[i]);
    const [next] = distribute({ ...s, ideal: 3, points: [], people: group });
    const load = (p: Point) =>
      last.tables
        .filter((t) => t.point?.name === p.name)
        .reduce((n, t) => n + t.ids.length - (t.left?.length || 0), 0);
    const points = s.points
      .filter((p) => p.active && (!p.capacity || load(p) + 3 <= p.capacity))
      .sort((a, b) => load(a) - load(b));
    if (s.points.length && !points.length) return;
    next.point = points[0];
    next.number = last.tables.length + 1;
    next.task = 1;
    last.tables.push(next);
    for (const i of best.reverse()) pool.splice(i, 1);
  }
}
function line(v: unknown, max = 150) {
  if (typeof v !== "string" || !v.trim() || v.trim().length > max)
    throw new InputError("Metni kontrol et.");
  return v.trim();
}
function list(v: unknown, max: number, len: number) {
  if (!Array.isArray(v) || !v.length || v.length > max)
    throw new InputError("Liste uzunluğunu kontrol et.");
  const items = v.map((x) => line(x, len));
  if (new Set(items).size !== items.length) throw new InputError("Tekrarlanan alan var.");
  return items;
}
export async function encounters(
  store: any,
  prefix: string,
  input: any,
  actor:
    | (PublicCard & { id: string; name: string; group?: { id: string; participantIds: string[] } })
    | null,
) {
  const key = prefix + "/encounters-v1.json",
    id = actor?.id || "",
    op = input.op || "read";
  const admin = !actor;
  const pictureId = randomUUID();
  function prompts(s: State, t: Seat, pid: string) {
    const pool = [
      ...new Set([
        ...s.questions,
        "İş dışında neye meraklısın?",
        "Son öğrendiğin şey ne?",
        "Birlikte ne deneyebiliriz?",
        "En çok hangi konuda destek arıyorsun?",
        "Hangi becerini paylaşabilirsin?",
        "Seni şaşırtan bir deneyim neydi?",
        "Bu yıl hangi fikri hayata geçirmek istiyorsun?",
        "Hangi projene bir ortak arıyorsun?",
        "İlk müşterini nasıl buldun?",
        "Kiminle tanışmak isterdin?",
        "Yarın neye başlamak isterdin?",
      ]),
    ];
    const offset = (s.guided - 1) * 5 + (t.number - 1) * 3;
    return t.ids.flatMap((other, i) =>
      other === pid
        ? []
        : [0, 1].map((k) => {
            const slot = t.ids.indexOf(pid) * 2 + (i > t.ids.indexOf(pid) ? i - 1 : i);
            return pool[(offset + slot + k * 6) % pool.length];
          }),
    );
  }
  function checkDeadline(s: State) {
    const last = s.rounds.at(-1);
    // Every team formed in the project round must submit; absent teams fall back to the 15-minute rule.
    const present = last?.tables.filter((t) => t.task != null && t.ids.length > (t.left?.length || 0)) || [];
    if (
      !s.poll &&
      s.mode === "active" &&
      s.guided === 3 &&
      s.cafe &&
      present.length > 0 &&
      present.every((t) => t.solution)
    )
      s.poll = "open";
    // No time limit: voting opens when every team submitted, or when the organizer opens it.
    return s;
  }
  const mutate = (s: State) => {
    checkDeadline(s);
    if (s.mode === "active" && s.guided === 3 && s.cafe && !s.poll && s.rounds.length) fillFiveTeams(s, s.rounds.at(-1)!);
    const last = s.rounds.at(-1),
      seat = last?.tables.find((t) => t.ids.includes(id) && !t.left?.includes(id));
    if (admin) {
      if (input.revision !== s.revision)
        throw new InputError("Panel değişti. Yenile ve tekrar dene.");
      if (op === "comment" && s.guided === 3 && input.round === s.rounds.length) {
        const target = last?.tables.find((t) => t.number === input.number);
        if (!target?.solution) throw new InputError("Fikir henüz tamamlanmadı.");
        target.comment = input.text ? line(input.text, 500) : "";
      } else if (op === "guided") {
        if (
          s.poll ||
          !(s.mode === "collect" || (s.mode === "active" && s.guided > 0 && s.guided < 3))
        )
          throw new InputError("Önce katılımı aç veya mevcut turu tamamla.");
        if (s.mode === "collect") {
          s.cafe = input.cafe === true;
          s.challenge = line(input.challenge, 200);
          s.theme = input.theme ? line(input.theme, 80) : "";
        }
        s.guided = (s.guided || 0) + 1;
        s.workshopRound = 1;
        const tables = distribute({ ...s, ideal: s.guided === 3 ? s.ideal : 3 });
        for (const t of tables) {
          t.task = 1;
          t.cafe = s.guided === 3 && s.cafe;
        }
        s.rounds.push({ started: Date.now(), tables });
        s.mode = "active";
      } else if (op === "points") {
        if (
          s.mode === "active" ||
          ![4, 5, 6].includes(input.ideal) ||
          !Array.isArray(input.points) ||
          input.points.length > 60
        )
          throw new InputError("Önce katılımı aç ve grup boyutunu seç.");
        s.ideal = input.ideal;
        s.points = input.points.map((p: any) => {
          if (!Number.isInteger(p.capacity) || p.capacity < 0 || p.capacity > 5000)
            throw new InputError("Kapasiteyi kontrol et.");
          return {
            name: line(p.name, 50),
            info: p.info ? line(p.info, 180) : "",
            capacity: p.capacity,
            active: p.active === true,
          };
        });
        if (
          s.points.length &&
          (!s.points.some((p) => p.active) ||
            new Set(s.points.map((p) => p.name)).size !== s.points.length)
        )
          throw new InputError("Farklı adlar kullan ve en az bir noktayı aç.");
      } else if (
        op === "openVote" &&
        s.workshopRound &&
        s.rounds.slice(s.first || 0).some((r) => r.tables.some((t) => t.solution && t.task != null))
      ) {
        s.poll = "open";
      } else if (op === "focus") {
        // Organizer: pull every phone to one screen ("wordcloud"), or release it ("").
        (s as { focus?: string }).focus = input.focus === "wordcloud" ? "wordcloud" : "";
      } else if (op === "closeVote" && s.poll === "open") {
        s.poll = "closed";
      } else if (op === "settings") {
        const names = list(input.names, 60, 40),
          questions = list(input.questions, 20, 150);
        if (!s.workshopRound && names.length < (last?.tables.length || 0))
          throw new InputError("Atanmış masayı silemezsin.");
        if (input.contexts !== undefined) {
          if (
            !Array.isArray(input.contexts) ||
            input.contexts.length !== names.length ||
            input.contexts.some((v) => typeof v !== "string" || v.length > 240)
          )
            throw new InputError("Her masa için en fazla 240 karakter yaz.");
          s.contexts = input.contexts.map((v) => v.trim());
        } else s.contexts = (s.contexts || []).slice(0, names.length);
        s.names = names;
        s.questions = questions;
      } else if (op === "sendDrafts") {
        // Organizer: send every cafe team that uploaded photos but has not submitted yet.
        for (const t of last?.tables || []) {
          if (t.task == null || t.solution || !Object.keys(t.pictures || {}).length) continue;
          t.solution = t.project?.[1] || t.project?.[0] || "Takım " + t.number;
        }
        checkDeadline(s);
      } else if (op === "relocate") {
        // Move one team to another meeting point during the round (e.g. an overflow team to the bar).
        const target = last?.tables.find((t) => t.number === input.number);
        if (!target) throw new InputError("Masa bulunamadı.");
        target.point = { name: line(input.name, 50), info: input.info ? line(input.info, 180) : "", capacity: 6, active: true };
      } else if (op === "launch") {
        // "Masaları oluştur": everyone who joined is placed in a cafe team right now.
        if (s.mode === "active" || s.poll) throw new InputError("Five zaten başladı.");
        if (s.people.length < 3) throw new InputError("Masa oluşturmak için en az 3 katılımcı gerekli.");
        s.first = s.rounds.length;
        s.poll = "";
        s.votes = {};
        startFive(
          s,
          input.theme ? line(input.theme, 80) : s.auto?.theme || "Kendi kafeni tasarla",
          input.challenge ? line(input.challenge, 200) : s.auto?.challenge || "İnsanlar sizin kafenize neden gelir ve hangi özel ürün için geri döner?",
        );
      } else if (op === "auto") {
        if (s.mode === "active" || s.poll)
          throw new InputError("Five zaten başladı. Yeni oturum için katılımı aç.");
        const threshold = Number.isInteger(input.threshold) && input.threshold >= 6 && input.threshold <= 500 ? input.threshold : 40;
        if (s.mode !== "collect") {
          s.guided = 0;
          s.workshopRound = 0;
          s.mode = "collect";
          s.first = s.rounds.length;
          s.poll = "";
          s.votes = {};
        }
        s.auto = { threshold, theme: line(input.theme, 80), challenge: line(input.challenge, 200) };
        if (s.people.length >= threshold) startFive(s, s.auto.theme, s.auto.challenge);
      } else if (op === "collect") {
        s.guided = 0;
        s.workshopRound = 0;
        s.mode = "collect";
        s.first = s.rounds.length;
        s.poll = "";
        s.votes = {};
      } else if (op === "manual") {
        s.guided = 0;
        s.workshopRound = 0;
        s.mode = "manual";
      } else if (op === "start") {
        if (s.poll || s.guided)
          throw new InputError("Rehberli tur veya final aktif. Yeni oturum için katılımı aç.");
        if (s.mode === "manual") throw new InputError("Önce katılımı aç.");
        if (s.workshopRound === 2)
          throw new InputError("İki tur tamamlandı. Yeni oturum için katılımı aç.");
        if (s.workshopRound === 1) s.workshopRound = 2;
        else if (input.workshop === true && s.mode === "collect") s.workshopRound = 1;
        s.rounds.push({
          started: Date.now(),
          tables:
            s.mode === "active" && s.next?.length && !input.anchor
              ? s.next
              : distribute(s, input.anchor === true),
        });
        s.mode = "active";
      } else if (op === "balance" && last && s.mode === "active") {
        if (s.workshopRound) throw new InputError("Görev sırasında masalar sabit.");
        if (Date.now() - last.started < 90000) throw new InputError("90 saniye dolmadı.");
        const present = last.tables.flatMap((t) => t.arrived);
        if (present.length < 2) throw new InputError("En az iki katılımcı masaya ulaşmalı.");
        const temp = { ...s, people: s.people.filter((p) => present.includes(p.id)) };
        const tables = distribute(temp);
        for (const t of tables) t.arrived = t.ids.slice();
        s.rounds.push({ started: Date.now() - 90000, tables });
      } else if (op === "hide") {
        s.answers = s.answers.filter((a) => a.id !== input.answerId);
      } else throw new InputError("İşlem geçersiz.");
      if (s.guided || s.mode !== "active" || s.workshopRound === 2) s.next = [];
      else if (op === "start" || op === "balance" || (op === "settings" && !s.next?.length))
        s.next = distribute(s);
      s.revision++;
    } else if (
      op === "join" &&
      (s.mode === "collect" ||
        // Before the organizer creates the tables, people who open the app join the Five pool.
        (s.mode === "manual" && !s.rounds.length) ||
        (s.mode === "active" &&
          last &&
          s.guided > 0 &&
          (s.guided < 3 || (s.cafe && !s.poll)) &&
          input.round === s.rounds.length &&
          !s.people.some((p) => p.id === id)))
    ) {
      // Automatic join sends no answers: fall back to the event registration.
      const fallback = (v: unknown) => (typeof v === "string" && v.trim() ? v : actor.intro || actor.jobTitle || "networking");
      const short = (v: unknown) => line(fallback(v).trim().slice(0, 150));
      const row = {
        id,
        name: actor.name,
        publicCode: actor.publicCode,
        jobTitle: actor.jobTitle,
        intro: actor.intro,
        need: short(input.need),
        offer: short(input.offer),
        interest: short(input.interest),
        joinedAt: Date.now(),
      };
      const old = s.people.find((p) => p.id === id);
      if (old) Object.assign(old, row);
      else s.people.push(row);
      if (s.mode === "collect" && s.auto && s.people.length >= s.auto.threshold)
        startFive(s, s.auto.theme, s.auto.challenge);
      else if (last && s.mode === "active") {
        if (s.guided === 3) fillFiveTeams(s, last);
        else fillWaiting(s, last);
      }
    } else if (op === "withdraw" && s.mode === "collect") {
      s.people = s.people.filter((p) => p.id !== id);
    } else if (op === "vote" && s.poll === "open") {
      const choice = s.rounds[input.voteRound - 1]?.tables.find((t) => t.number === input.number);
      if (
        !Number.isInteger(input.voteRound) ||
        input.voteRound <= (s.first || 0) ||
        !choice?.solution ||
        choice.task == null ||
        choice.ids.includes(id)
      )
        throw new InputError("Başka bir grubun sonucunu seç.");
      if (s.guided) {
        if (
          input.voteRound !== s.rounds.length ||
          !Array.isArray(input.scores) ||
          input.scores.length !== 3 ||
          !input.scores.every((v: number) => Number.isInteger(v) && v >= 1 && v <= 5)
        )
          throw new InputError("Üç ölçütü de puanla.");
        (choice.scores ??= {})[id] = input.scores;
      } else s.votes[id] = input.voteRound + "-" + input.number;
    } else if (op === "answer") {
      const g = actor.group;
      if (
        !g ||
        input.groupId !== g.id ||
        !g.participantIds.includes(input.to) ||
        input.to === id ||
        !s.questions.includes(input.question)
      )
        throw new InputError("Güncel grubunu ve soruyu kontrol et.");
      const old = s.answers.find(
        (a) =>
          a.group === g.id && a.from === id && a.to === input.to && a.question === input.question,
      );
      const answer = {
        id: randomUUID(),
        from: id,
        to: input.to,
        group: g.id,
        question: input.question,
        text: line(input.text, 220),
        visible: false,
      };
      if (old) Object.assign(old, answer);
      else s.answers.push(answer);
    } else if (op === "approve" || op === "remove") {
      const a = s.answers.find((a) => a.id === input.answerId && a.to === id);
      if (!a) throw new InputError("Cevap bulunamadı.");
      if (op === "approve") a.visible = true;
      else s.answers = s.answers.filter((x) => x !== a);
    } else if (seat && last && input.round === s.rounds.length && s.mode === "active") {
      if (s.guided && input.seatNumber != null && input.seatNumber !== seat.number)
        throw new InputError("Grup değişti.");
      if (op === "rematch" && s.guided > 0 && s.guided < 3 && input.seatNumber === seat.number) {
        (seat.left ??= []).push(id);
        fillWaiting(s, last);
        return s;
      }
      // "Grubumu buldum" is optional: any action at the table counts as having arrived.
      if (op !== "arrive" && !seat.arrived.includes(id)) {
        seat.arrived.push(id);
        (seat.arrivalSeconds ??= {})[id] = Math.floor((Date.now() - last.started) / 1000);
      }
      if (op === "arrive") {
        if (!seat.arrived.includes(id)) {
          seat.arrived.push(id);
          (seat.arrivalSeconds ??= {})[id] = Math.floor((Date.now() - last.started) / 1000);
        }
      } else if (s.guided) {
        if (s.poll || seat.solution) throw new InputError("Grup cevabı kapandı.");
        const cards = (seat.cards ??= {}),
          mine = (cards[id] ??= []);
        if (seat.cafe && op === "duty") {
          (seat.duties ??= {})[id] = line(input.text, 55);
          return s;
        }
        if (
          seat.cafe &&
          op === "picture" &&
          seat.writer === id &&
          ["logo", "space", "product"].includes(input.slot)
        ) {
          (seat.pictures ??= {})[input.slot] = pictureId;
          return s;
        }
        // Cafe teams start like Match: one get-to-know question about each teammate, then the project.
        if (s.guided < 3 || seat.cafe) (seat.prompts ??= {})[id] ??= prompts(s, seat, id);
        const count = s.guided === 3 ? (seat.cafe ? seat.ids.length - 1 : 4) : 2 * (seat.ids.length - 1);
        if (op === "card" && input.index === mine.length && mine.length < count) {
          mine.push({ text: line(input.text, 240), share: s.guided === 3 && input.share === true });
        } else if (s.guided === 3) {
          const project = (seat.project ??= []);
          if (op === "claim" && input.version === (seat.version || 0)) {
            seat.writer = id;
            seat.version = (seat.version || 0) + 1;
          } else if (seat.writer === id && op === "release") {
            delete seat.writer;
            seat.version = (seat.version || 0) + 1;
          } else if (
            seat.writer === id &&
            op === "project" &&
            project.length < (seat.cafe ? 4 : 7) &&
            input.index === project.length
          ) {
            project.push(line(input.text, project.length < 2 ? 55 : 240));
          } else if (
            seat.writer === id &&
            op === "publish" &&
            (project.length === (seat.cafe ? 4 : 7) ||
              // A cafe team that uploaded photos may send what it has, even with fields missing.
              (seat.cafe && Object.keys(seat.pictures || {}).length > 0))
          ) {
            if (seat.cafe && typeof input.pitch === "string" && input.pitch.trim())
              seat.pitch = line(input.pitch, 180);
            seat.solution = project[1] || project[0] || "Takım " + seat.number;
            checkDeadline(s); // the last team's submission opens voting right away
          } else throw new InputError("Not tutucu veya kart değişti. Masayı kontrol et.");
        } else throw new InputError("Kart değişti.");
      } else if (
        op === "swap" &&
        seat.task != null &&
        !seat.solution &&
        input.swaps === seat.swaps
      ) {
        seat.task = (seat.task + 1) % 6;
        seat.swaps = (seat.swaps || 0) + 1;
      } else if (op === "solve") {
        if (s.poll) throw new InputError("Final başladı.");
        if (seat.solution) throw new InputError("Ortak cevap zaten kaydedildi.");
        if (seat.task != null) {
          if (input.swaps !== seat.swaps)
            throw new InputError("Görev değişti. Yeni kartı kontrol et.");
          const count = [0, 4].includes(seat.task) ? 3 : 1;
          if (!Array.isArray(input.outputs) || input.outputs.length !== count)
            throw new InputError("Tüm alanları doldurun.");
          seat.solution = input.outputs.map((v) => line(v, 180)).join("\n");
        } else {
          seat.solution = line(input.solution, 300);
        }
      } else if (
        seat.task == null &&
        op === "rate" &&
        Number.isInteger(input.rating) &&
        input.rating >= 1 &&
        input.rating <= 5
      )
        seat.ratings[id] = input.rating;
      else throw new InputError("İşlem geçersiz.");
    } else throw new InputError("Tur değişti. Ekranı yenile.");
    return s;
  };
  try {
    if (op === "picture") {
      const state = await readAtomicState(store, key, initial);
      const target = state.rounds
        .at(-1)
        ?.tables.find((t) => t.writer === id && t.number === input.seatNumber);
      if (
        !actor ||
        !target?.cafe ||
        target.solution ||
        state.poll ||
        state.rounds.length !== input.round ||
        typeof input.image !== "string" ||
        input.image.length > 180000 ||
        !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(input.image)
      )
        throw new InputError("Görseli veya not tutucu yetkisini kontrol et.");
      await store.set(prefix + "/cafe/" + pictureId, input.image);
    }
    const s =
      op === "read" || op === "note" || op === "getPicture"
        ? checkDeadline(await readAtomicState(store, key, initial))
        : await atomicState(store, key, initial, mutate);
    const last = s.rounds.at(-1),
      table = last?.tables.find((t) => t.ids.includes(id) && !t.left?.includes(id));
    if (op === "getPicture") {
      const target = last?.tables.find((t) =>
        Object.values(t.pictures || {}).includes(input.pictureId),
      );
      if (!target || !(admin || target === table || (s.poll && target.solution)))
        throw new InputError("Görsel erişimi kapalı.");
      return Response.json(
        { image: await store.get(prefix + "/cafe/" + input.pictureId, { consistency: "strong" }) },
        { headers: { "cache-control": "private,no-store" } },
      );
    }
    const room = prefix + "/five-chat/" + s.rounds.length + "-" + table?.number + ".json";
    const allowed =
      !admin &&
      s.mode === "active" &&
      table?.task != null &&
      (s.guided > 0 || table.arrived.includes(id));
    let notes: Note[] = [];
    const empty = (): Note[] => [];
    if (op === "note") {
      if (
        !allowed ||
        (input.seatNumber != null && input.seatNumber !== table?.number) ||
        input.round !== s.rounds.length ||
        !["Rolüm", "Yapabilirim", "Fikrim var", "Problem", "Not"].includes(input.kind)
      )
        throw new InputError("Güncel grubunu kontrol et.");
      const note = {
        author: id,
        name: actor!.name,
        kind: input.kind,
        text: line(input.text, 300),
        at: Date.now(),
      };
      notes = await atomicState(store, room, empty, (rows) => {
        rows.push(note);
        if (rows.length > 150) rows.shift();
        return rows;
      });
      await notifyParticipants(
        prefix,
        (table?.ids || []).filter((pid) => pid !== id),
        `🧩 Five · ${note.name} (${note.kind}): ${note.text}`,
      );
    } else if (allowed) notes = await readAtomicState(store, room, empty);
    const counts = new Map<string, number>();
    for (const v of Object.values(s.votes || {})) counts.set(v, (counts.get(v) || 0) + 1);
    const next =
      s.mode === "active" && s.next?.find((t) => t.ids.includes(id) && !t.left?.includes(id));
    const shared = (t: Seat) =>
      t.ids.flatMap((pid) =>
        (t.cards?.[pid] || []).flatMap((c, index) =>
          c.share ? [{ name: s.people.find((p) => p.id === pid)?.name, text: c.text, index }] : [],
        ),
      );
    const summary = (t: Seat) => ({
      ...(s.guided
        ? {
            mine: t.ids.indexOf(id),
            cards: t.cards?.[id] || [],
            progress: t.ids.map((pid) => t.cards?.[pid]?.length || 0),
            cafe: t.cafe,
            pitch: t.pitch,
            pictures: t.pictures,
            duties: t.ids.map((pid) => t.duties?.[pid] || ""),
            prompts: (s.guided < 3 || t.cafe) && !admin ? t.prompts?.[id] || prompts(s, t, id) : [],
            project: t.project || [],
            writer: s.people.find((p) => p.id === t.writer)?.name,
            writing: t.writer === id,
            version: t.version || 0,
            ...(admin
              ? {
                  comment: t.comment,
                  voteCount: Object.keys(t.scores || {}).length,
                  scoreRows: Object.values(t.scores || {}),
                }
              : {}),
            purpose: t.ids.flatMap((pid) => {
              const p = s.people.find((x) => x.id === pid)!;
              const peer = s.people.find(
                (x) =>
                  x.id !== pid && t.ids.includes(x.id) && overlap(words(p.need), words(x.offer)),
              );
              return peer
                ? [peer.name + " ile " + p.name + " şu konuyu konuşabilir: " + p.need]
                : [];
            })[0],
            approved: t.accepted?.includes(id),
            approvedCount: t.accepted?.length || 0,
          }
        : {}),
      task: t.task,
      swaps: t.swaps,
      role: t.roles?.[t.ids.indexOf(id)],
      number: t.number,
      topic: t.point?.info || (t.point ? "" : s.contexts?.[t.number - 1]) || t.topic,
      name: t.point?.name || s.names[(t.number - 1) % s.names.length],
      solution: t.solution,
      members: t.ids.map((pid) => {
        const person = s.people.find((p) => p.id === pid);
        return {
          name: person?.name || "Katılımcı",
          ...(s.guided && !admin
            ? {
                publicCode: person?.publicCode,
                jobTitle: person?.jobTitle,
                intro: person?.intro,
                participantId: pid,
              }
            : {}),
          left: t.left?.includes(pid),
          arrived: t.arrived.includes(pid) && !t.left?.includes(pid),
          seconds: t.arrivalSeconds?.[pid],
        };
      }),
      rating: t.ratings[id],
      here: t.arrived.includes(id),
      ratings: admin ? Object.values(t.ratings) : [],
    });
    const data = {
      waitingCount: last && s.guided > 0 && s.guided < 3 ? waitingPeople(s, last).length : 0,
      guided: s.guided || 0,
      theme: s.theme,
      challenge: s.challenge,
      demo: prefix.includes("/demo/"),
      workshopRound: s.workshopRound || 0,
      revision: s.revision,
      mode: s.mode,
      round: s.rounds.length,
      started: last?.started,
      now: Date.now(),
      questions: s.questions,
      count: s.people.length,
      auto: s.auto ? { threshold: s.auto.threshold } : null,
      answers: s.answers
        .filter((a) => a.visible || a.to === id || a.from === id)
        .map((a) => ({
          id: a.id,
          text: a.text,
          question: a.question,
          visible: a.visible,
          mine: a.to === id,
          sent: a.from === id,
        })),
      notes: notes.map(({ author, ...note }) => ({ ...note, mine: author === id })),
      poll: s.poll || "",
      focus: (s as { focus?: string }).focus || "",
      choice: s.votes?.[id],
      ideal: s.ideal || 4,
      creations:
        admin || s.poll
          ? s.rounds.flatMap((r, i) =>
              i < (s.first || 0)
                ? []
                : r.tables
                    .filter((t) => t.task != null && t.solution)
                    .map((t) => ({
                      ...(s.guided
                        ? {
                            cafe: t.cafe,
                            pitch: t.pitch,
                            pictures: t.pictures,
                            project: t.project,
                            shared: shared(t),
                            scores: t.scores?.[id],
                            average:
                              s.poll === "closed"
                                ? Object.values(t.scores || {})
                                    .flat()
                                    .reduce((a, b) => a + b, 0) /
                                  (Object.keys(t.scores || {}).length || 1)
                                : undefined,
                          }
                        : {}),
                      round: i + 1,
                      number: t.number,
                      task: t.task,
                      solution: t.solution,
                      mine: t.ids.includes(id),
                      votes: s.guided
                        ? s.poll === "closed"
                          ? Object.keys(t.scores || {}).length
                          : 0
                        : counts.get(i + 1 + "-" + t.number) || 0,
                    })),
            )
          : [],
      ...(admin
        ? {
            points: s.points || [],
            groups: s.rounds
              .slice(s.first || 0)
              .reduce((n, r) => n + r.tables.filter((t) => t.task != null).length, 0),
            names: s.names,
            contexts: s.contexts || [],
            tables: last?.tables.map(summary) || [],
          }
        : {
            nextTable: next
              ? {
                  number: next.number,
                  name: next.point?.name || s.names[(next.number - 1) % s.names.length],
                  topic:
                    next.point?.info ||
                    (next.point ? "" : s.contexts?.[next.number - 1]) ||
                    next.topic,
                }
              : undefined,
            me: s.people.find((p) => p.id === id),
            waitingCount: last && s.mode === "active" ? waitingPeople(s, last).length : undefined,
            table: table && summary(table),
          }),
    };
    return Response.json(data, { headers: { "cache-control": "private,no-store" } });
  } catch (e) {
    return new Response(e instanceof InputError ? e.message : "Tekrar dene", { status: 400 });
  }
}

// Public stage view of the Five project round: submitted projects only, no notes or contact data.
// Per-team scores stay hidden until the admin closes voting, so the screen cannot bias the vote.
export async function fiveStage(store: any, prefix: string, pictureId?: string, reveal = false) {
  const s = (await readAtomicState(store, prefix + "/encounters-v1.json", initial)) as State;
  const last = s.rounds.at(-1);
  const teams = s.guided === 3 && last ? last.tables.filter((t) => t.task != null) : [];
  if (pictureId) {
    // Public screens see submitted projects only; the organizer link (reveal) sees every team's photos.
    const allowed = teams.some((t) => (t.solution || reveal) && Object.values(t.pictures || {}).includes(pictureId));
    return allowed ? ((await store.get(prefix + "/cafe/" + pictureId, { consistency: "strong" })) as string | null) : null;
  }
  const closed = s.poll === "closed" || reveal;
  const creations = teams
    .filter((t) => t.solution)
    .map((t) => {
      const scores = Object.values(t.scores || {}).filter((v) => Array.isArray(v) && v.length === 3);
      const total = scores.reduce((n, v) => n + v[0] + v[1] + v[2], 0);
      return {
        number: t.number,
        team: t.project?.[0] || "",
        name: t.solution,
        fields: (t.project || []).slice(2),
        pitch: t.pitch || "",
        pictures: t.pictures || {},
        members: t.ids.length - (t.left?.length || 0),
        votes: closed ? scores.length : null,
        average: closed && scores.length ? total / scores.length : null,
        criteria: closed && scores.length ? [0, 1, 2].map((i) => scores.reduce((n, v) => n + v[i], 0) / scores.length) : null,
      };
    });
  return {
    mode: s.mode,
    guided: s.guided,
    poll: s.poll || "",
    revealed: reveal,
    theme: s.theme || "",
    challenge: s.challenge || "",
    people: s.people.length,
    auto: s.auto ? { threshold: s.auto.threshold } : null,
    teams: teams.length,
    submitted: creations.length,
    totalVotes: teams.reduce((n, t) => n + Object.keys(t.scores || {}).length, 0),
    // Organizer only: every team's photos and draft, submitted or not.
    gallery: reveal
      ? teams.map((t) => ({
          number: t.number,
          point: t.point?.name || "",
          team: t.project?.[0] || "",
          name: t.project?.[1] || "",
          pictures: t.pictures || {},
          submitted: !!t.solution,
        }))
      : undefined,
    started: s.guided === 3 ? last?.started ?? null : null,
    now: Date.now(),
    creations,
  };
}
