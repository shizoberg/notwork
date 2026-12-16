import { atomicState, readAtomicState } from "./_atomic-state.mjs";
import { randomUUID } from "node:crypto";
class InputError extends Error {}
type Person = { id: string; name: string; need: string; offer: string; interest: string };
type Seat = {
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
function distribute(s: State, anchor = false) {
  const capacity = s.workshopRound ? 4 : 5;
  const pool = s.people.slice(),
    tables: Seat[] = [];
  if (pool.length < 2 || pool.length > s.names.length * capacity)
    throw new InputError("En az 2 kişi gerekli. Kapasite için gerekirse masa ekle.");
  const n = Math.ceil(pool.length / capacity);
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
  const overlap = (a: Set<string>, b: Set<string>) => Array.from(a).filter((w) => b.has(w)).length;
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
    tables.push({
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
  actor: { id: string; name: string; group?: { id: string; participantIds: string[] } } | null,
) {
  const key = prefix + "/encounters-v1.json",
    id = actor?.id || "",
    op = input.op || "read";
  const admin = !actor;
  const mutate = (s: State) => {
    const last = s.rounds.at(-1),
      seat = last?.tables.find((t) => t.ids.includes(id));
    if (admin) {
      if (input.revision !== s.revision)
        throw new InputError("Panel değişti. Yenile ve tekrar dene.");
      if (op === "settings") {
        const names = list(input.names, 60, 40),
          questions = list(input.questions, 20, 150);
        if (names.length < (last?.tables.length || 0))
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
      } else if (op === "collect") {
        s.workshopRound = 0;
        s.mode = "collect";
      } else if (op === "manual") {
        s.workshopRound = 0;
        s.mode = "manual";
      } else if (op === "start") {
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
      if (s.mode !== "active" || s.workshopRound === 2) s.next = [];
      else if (op === "start" || op === "balance" || (op === "settings" && !s.next?.length))
        s.next = distribute(s);
      s.revision++;
    } else if (op === "join" && s.mode === "collect") {
      const row = {
        id,
        name: actor.name,
        need: line(input.need),
        offer: line(input.offer),
        interest: line(input.interest),
      };
      const old = s.people.find((p) => p.id === id);
      if (old) Object.assign(old, row);
      else s.people.push(row);
    } else if (op === "withdraw" && s.mode === "collect") {
      s.people = s.people.filter((p) => p.id !== id);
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
      if (op !== "arrive" && !seat.arrived.includes(id))
        throw new InputError("Önce masaya ulaştığını bildir.");
      if (op === "arrive") {
        if (!seat.arrived.includes(id)) {
          seat.arrived.push(id);
          (seat.arrivalSeconds ??= {})[id] = Math.floor((Date.now() - last.started) / 1000);
        }
      } else if (
        op === "swap" &&
        seat.task != null &&
        !seat.solution &&
        input.swaps === seat.swaps
      ) {
        seat.task = (seat.task + 1) % 6;
        seat.swaps = (seat.swaps || 0) + 1;
      } else if (op === "solve") {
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
    const s =
      op === "read"
        ? await readAtomicState(store, key, initial)
        : await atomicState(store, key, initial, mutate);
    const last = s.rounds.at(-1),
      table = last?.tables.find((t) => t.ids.includes(id));
    const next = s.mode === "active" && s.next?.find((t) => t.ids.includes(id));
    const summary = (t: Seat) => ({
      task: t.task,
      swaps: t.swaps,
      role: t.roles?.[t.ids.indexOf(id)],
      number: t.number,
      topic: s.contexts?.[t.number - 1] || t.topic,
      name: s.names[t.number - 1],
      solution: t.solution,
      members: t.ids.map((pid) => ({
        name: s.people.find((p) => p.id === pid)?.name,
        arrived: t.arrived.includes(pid),
        seconds: t.arrivalSeconds?.[pid],
      })),
      rating: t.ratings[id],
      here: t.arrived.includes(id),
      ratings: admin ? Object.values(t.ratings) : [],
    });
    const data = {
      demo: prefix.includes("/demo/"),
      workshopRound: s.workshopRound || 0,
      revision: s.revision,
      mode: s.mode,
      round: s.rounds.length,
      started: last?.started,
      now: Date.now(),
      questions: s.questions,
      count: s.people.length,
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
      ...(admin
        ? {
            creations: s.rounds.flatMap((r, i) =>
              r.tables
                .filter((t) => t.task != null && t.solution)
                .map((t) => ({
                  round: i + 1,
                  number: t.number,
                  task: t.task,
                  solution: t.solution,
                })),
            ),
            groups: s.rounds.reduce((n, r) => n + r.tables.filter((t) => t.task != null).length, 0),
            names: s.names,
            contexts: s.contexts || [],
            tables: last?.tables.map(summary) || [],
          }
        : {
            nextTable: next
              ? {
                  number: next.number,
                  name: s.names[next.number - 1],
                  topic: s.contexts?.[next.number - 1] || next.topic,
                }
              : undefined,
            me: s.people.find((p) => p.id === id),
            table: table && summary(table),
          }),
    };
    return Response.json(data, { headers: { "cache-control": "private,no-store" } });
  } catch (e) {
    return new Response(e instanceof InputError ? e.message : "Tekrar dene", { status: 400 });
  }
}
