import { getStore } from "@netlify/blobs";
import seedData from "../data/21-agustos-wordcloud-seed.json" with { type: "json" };
import { getEventProductRuntimeContext } from "./_event-product-context.mjs";

type WordcloudQuestion = {
  id: string;
  order: number;
  title: string;
  helper: string;
  isActive: boolean;
  maxAnswersPerSession: number;
  updatedAt: string;
};

type WordcloudEventConfig = {
  eventId: string;
  title: string;
  shortTitle: string;
  isOpen: boolean;
  allowEdit: boolean;
  updatedAt: string;
};

type WordcloudAnswer = {
  id: string;
  eventId: string;
  questionId: string;
  sessionId: string;
  rawText: string;
  normalizedText: string;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
};

type SeedData = {
  event: WordcloudEventConfig;
  questions: WordcloudQuestion[];
  answers: Array<{ questionId: string; rawText: string }>;
};

export type AdminInput = {
  password?: string;
  action?: string;
  event?: string;
  eventId?: string;
  eventSlug?: string;
  mode?: "demo" | "live";
  answerLimit?: number;
  answerOffset?: number;
  question?: Partial<WordcloudQuestion>;
  questionId?: string;
  answerId?: string;
  isVisible?: boolean;
  event?: Partial<WordcloudEventConfig>;
};

export type PublicInput = {
  action?: string;
  event?: string;
  eventId?: string;
  eventSlug?: string;
  sessionId?: string;
  questionId?: string;
  answer?: string;
  answers?: Array<{ questionId?: string; answer?: string }>;
};

const legacyEventId = "21-agustos-2026";
const storeName = "event-wordcloud";
const legacyDemoDatasetCode = "21agustos-demo";
const legacyLiveDatasetCode = "21agustoscanli";
const legacyDatasetCode =
  process.env.WORDCLOUD_DATASET?.trim() ||
  process.env.EVENT_WORDCLOUD_DATASET?.trim() ||
  process.env.NETLIFY_WORDCLOUD_DATASET?.trim() ||
  legacyLiveDatasetCode;
const legacyDatasetPrefix = `events/${legacyDatasetCode}/wordcloud`;

export function getWordcloudStore() {
  return getStore({ name: storeName, consistency: "strong" });
}

function getWordcloudContext() {
  return getEventProductRuntimeContext("wordcloud");
}

function getWordcloudPrefix() {
  return getWordcloudContext()?.keyPrefix || legacyDatasetPrefix;
}

export function getWordcloudEventId() {
  return getWordcloudContext()?.eventId || legacyEventId;
}

function getSeededKey() {
  return `${getWordcloudPrefix()}/meta/seeded-v2`;
}

export function getWordcloudDatasetInfo() {
  const context = getWordcloudContext();
  if (context) {
    return {
      storeName,
      eventId: context.eventId,
      eventSlug: context.eventSlug,
      datasetCode: `${context.eventSlug}-${context.mode}`,
      activeDatabaseCode: `${context.eventSlug}-${context.mode}`,
      demoDatabaseCode: `${context.eventSlug}-demo`,
      liveDatabaseCode: `${context.eventSlug}-live`,
      keyPrefix: context.keyPrefix,
      mode: context.mode,
    };
  }
  return {
    storeName,
    eventId: legacyEventId,
    eventSlug: legacyEventId,
    datasetCode: legacyDatasetCode,
    activeDatabaseCode: legacyDatasetCode,
    demoDatabaseCode: legacyDemoDatasetCode,
    liveDatabaseCode: legacyLiveDatasetCode,
    keyPrefix: legacyDatasetPrefix,
    mode: legacyDatasetCode === legacyLiveDatasetCode ? ("live" as const) : ("demo" as const),
  };
}

export function clean(value: unknown, maxLength: number) {
  return typeof value === "string"
    ? value
        .replace(/[\r\n\t]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, maxLength)
    : "";
}

export function normalizeText(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/[“”"'.!?;:()[\]{}<>/\\|=+*_~`^%$#@]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

export function isBlockedAnswer(rawText: string, normalizedText = normalizeText(rawText)) {
  const compact = normalizedText.replace(/\s+/g, "");
  const tokenText = ` ${normalizedText} `;
  const blockedPatterns = [
    /(^|\s)s[i1]k\w*(\s|$)/,
    /(^|\s)s[iı1]ç\w*(\s|$)/,
    /(^|\s)(am|amk|amc[iı]k\w*|am[iı]na\w*)(\s|$)/,
    /(^|\s)yar+r+ak\w*(\s|$)/,
    /(^|\s)or[o0]spu\w*(\s|$)/,
    /(^|\s)piç\w*(\s|$)/,
    /(^|\s)g[oö]t\w*(\s|$)/,
  ];
  return blockedPatterns.some((pattern) => pattern.test(tokenText)) || /yar+r+ak/.test(compact);
}

export function questionKey(questionId: string) {
  return `${getWordcloudPrefix()}/questions/${questionId}.json`;
}

export function sessionKey(sessionId: string) {
  return `${getWordcloudPrefix()}/sessions/${sessionId}.json`;
}

export function answerKey(questionId: string, sessionId: string) {
  return `${getWordcloudPrefix()}/answers/${questionId}/${sessionId}.json`;
}

export function adminActionKey() {
  return `${getWordcloudPrefix()}/admin-actions/${Date.now()}-${crypto.randomUUID()}.json`;
}

function configKey() {
  return `${getWordcloudPrefix()}/config.json`;
}

// null deactivates a seed question for that event.
const decemberWordcloudQuestions: Record<string, Record<string, [string, string] | null>> = {
  "12-aralik-2026-de": {
    q2: ["Kendini nasıl tanımlarsın?", "Cevaplarla bu etkinlikte kimlerin olduğunu birlikte keşfedeceğiz. Örneğin öğrenci, girişimci veya tasarımcı yazabilirsin."],
    q3: ["Önümüzdeki bir yılda neyi başarmak istersin?", "Örn: yeni bir işe başlamak."],
  },
  "14-aralik-2026": {
    q1: ["Şu an hangi alanda okuyorsun ya da çalışıyorsun?", "Örn: yazılım, psikoloji, tasarım."],
    q2: ["Önümüzdeki bir yılda neyi başarmak istersin?", "Örn: staj bulmak, bir proje başlatmak."],
    q3: ["Bu etkinlikte kiminle tanışmak sana iyi gelir?", "Örn: bir mentor, ekip arkadaşı ya da tasarımcı."],
  },
  "19-aralik-2026": {
    q1: ["Bugün burada nasıl bağlantılar arıyorsun?", "Bir kelime veya kısa bir ifade yaz. Örn: yatırımcı, ekip arkadaşı, mentor, müşteri."],
    q2: ["Senin title'ın nedir?", "Unvanını kısaca yaz. Örn: ürün tasarımcısı, yazılım geliştirici, kurucu."],
    q3: null,
  },
  "19-aralik-ankara-2026": {
    q1: ["Bu etkinlikten beklentilerin neler?", "Bir kelime veya kısa bir ifade yaz. Örn: yeni bağlantılar, ilham, iş birliği."],
    q2: ["Burada kimler var? Unvanını ve çalışma alanını yazar mısın?", "Örn: ürün tasarımcısı, yazılım geliştirici, girişimci."],
    q3: null,
  },
};

function applyEventQuestionDefault(question: WordcloudQuestion): WordcloudQuestion {
  const slug = getWordcloudContext()?.event.slug;
  const replacement = slug ? decemberWordcloudQuestions[slug]?.[question.id] : undefined;
  const original = (seedData as SeedData).questions.find(({ id }) => id === question.id);
  if (replacement === null && question.title === original?.title) return { ...question, isActive: false };
  if (!replacement || question.title !== original?.title || question.updatedAt !== original.updatedAt) {
    return question;
  }
  const [title, helper] = replacement;
  return { ...question, title, helper };
}

export async function ensureSeeded(store = getWordcloudStore()) {
  const seededKey = getSeededKey();
  const seeded = await store.get(seededKey, { consistency: "strong" });
  if (seeded) {
    await applyQuestionDefaultsToSeededDataset(store);
    return;
  }

  const seed = seedData as SeedData;
  const context = getWordcloudContext();
  const event = context
    ? {
        ...seed.event,
        eventId: context.eventId,
        title: context.event.title,
        shortTitle: context.event.shortTitle,
        isOpen: context.event.entry.isOpen && context.enabled,
        updatedAt: new Date().toISOString(),
      }
    : seed.event;
  await store.setJSON(configKey(), event);
  await Promise.all(
    seed.questions.map((question) => store.setJSON(questionKey(question.id), applyEventQuestionDefault(question))),
  );
  await store.set(seededKey, new Date().toISOString());
}

// Datasets seeded before an event's questions were configured keep the generic seed questions.
// Rewrite those once, only while they are still untouched seed questions; admin edits always win.
async function applyQuestionDefaultsToSeededDataset(store: ReturnType<typeof getWordcloudStore>) {
  const slug = getWordcloudContext()?.event.slug;
  if (slug !== "19-aralik-2026") return;
  const marker = `${getWordcloudPrefix()}/question-defaults-${slug}-v1.json`;
  if (await store.get(marker, { consistency: "strong" })) return;
  for (const id of Object.keys(decemberWordcloudQuestions[slug])) {
    const stored = await store.get(questionKey(id), { type: "json", consistency: "strong" }) as WordcloudQuestion | null;
    if (!stored) continue;
    const next = applyEventQuestionDefault(stored);
    if (next !== stored) await store.setJSON(questionKey(id), next);
  }
  await store.setJSON(marker, { at: new Date().toISOString() });
}

export async function resetDemoWordcloudDataset(store = getWordcloudStore()) {
  if (getWordcloudDatasetInfo().mode !== "demo") {
    throw new Error("WordCloud reset sadece demo database üzerinde çalışır");
  }
  const { blobs } = await store.list({ prefix: `${getWordcloudPrefix()}/` });
  await Promise.all(blobs.map((blob) => store.delete(blob.key)));
  await ensureSeeded(store);
}

export async function seedWordcloudLoadTest(store = getWordcloudStore(), participantCount = 100) {
  if (getWordcloudDatasetInfo().mode !== "demo") {
    throw new Error("Load test sadece demo database üzerinde çalışır");
  }
  await resetDemoWordcloudDataset(store);
  const questions = await getQuestions(store);
  const answerPools = [
    ["cesaret", "network", "müşteri", "mentor", "pazarlama", "ekip", "fikir", "yatırım"],
    ["iletişim", "odak", "sabır", "hata", "satış", "güven", "disiplin", "merak"],
    ["bağlantı", "ilham", "deneyim", "ortaklık", "hikaye", "sahne", "öğrenme", "topluluk"],
  ];
  const nowMs = Date.now();
  const jobs: Array<Promise<unknown>> = [];

  for (let participantIndex = 0; participantIndex < participantCount; participantIndex += 1) {
    const sessionId = `load-test-${String(participantIndex + 1).padStart(3, "0")}`;
    const now = new Date(nowMs + participantIndex).toISOString();
    jobs.push(
      store.setJSON(sessionKey(sessionId), {
        id: sessionId,
        eventId: getWordcloudEventId(),
        createdAt: now,
        updatedAt: now,
        source: "load-test",
      }),
    );
    questions.forEach((question, questionIndex) => {
      const pool = answerPools[questionIndex % answerPools.length];
      const rawText = pool[(participantIndex + questionIndex * 3) % pool.length];
      const answer: WordcloudAnswer = {
        id: crypto.randomUUID(),
        eventId: getWordcloudEventId(),
        questionId: question.id,
        sessionId,
        rawText,
        normalizedText: normalizeText(rawText),
        isVisible: true,
        createdAt: now,
        updatedAt: now,
      };
      jobs.push(store.setJSON(answerKey(question.id, sessionId), answer));
    });
  }

  await Promise.all(jobs);
  await logAdminAction(store, "seedLoadTest", { participantCount, questions: questions.length });
  return getResults(store);
}

export async function getEventConfig(store = getWordcloudStore()) {
  await ensureSeeded(store);
  return (await store.get(configKey(), {
    type: "json",
    consistency: "strong",
  })) as WordcloudEventConfig;
}

export async function getQuestions(store = getWordcloudStore()) {
  await ensureSeeded(store);
  const { blobs } = await store.list({ prefix: `${getWordcloudPrefix()}/questions/` });
  const rows = await Promise.all(
    blobs.map((blob) => store.get(blob.key, { type: "json", consistency: "strong" })),
  );
  return (rows.filter(Boolean) as WordcloudQuestion[]).map(applyEventQuestionDefault).sort(
    (first, second) => first.order - second.order || first.title.localeCompare(second.title, "tr"),
  );
}

export async function getAnswers(store = getWordcloudStore()) {
  await ensureSeeded(store);
  const { blobs } = await store.list({ prefix: `${getWordcloudPrefix()}/answers/` });
  const rows = await Promise.all(
    blobs.map((blob) => store.get(blob.key, { type: "json", consistency: "strong" })),
  );
  return (rows.filter(Boolean) as WordcloudAnswer[]).sort((first, second) =>
    second.updatedAt.localeCompare(first.updatedAt),
  );
}

export function buildWordcloudResults(
  event: WordcloudEventConfig,
  questions: WordcloudQuestion[],
  answers: WordcloudAnswer[],
) {
  const visibleAnswers = answers.filter((answer) => answer.isVisible && answer.normalizedText);
  const results: Record<string, Array<{ text: string; count: number; variants: string[] }>> = {};

  for (const question of questions) {
    const grouped = new Map<string, { text: string; count: number; variants: Set<string> }>();
    for (const answer of visibleAnswers.filter((row) => row.questionId === question.id)) {
      const current = grouped.get(answer.normalizedText) || {
        text: answer.normalizedText,
        count: 0,
        variants: new Set<string>(),
      };
      current.count += 1;
      current.variants.add(answer.rawText);
      grouped.set(answer.normalizedText, current);
    }
    results[question.id] = [...grouped.values()]
      .sort(
        (first, second) =>
          second.count - first.count || first.text.localeCompare(second.text, "tr"),
      )
      .slice(0, 80)
      .map((word) => ({
        text: word.text,
        count: word.count,
        variants: [...word.variants].slice(0, 6),
      }));
  }

  return {
    event,
    questions,
    activeQuestionId: questions.find((question) => question.isActive)?.id || questions[0]?.id || "",
    results,
    totalVisibleAnswers: visibleAnswers.length,
    generatedAt: new Date().toISOString(),
  };
}

// Results are identical for every phone and stage screen and polled every few seconds.
// Share one computation per dataset for a short window inside each function instance.
const resultsCache = new Map<string, { expiresAt: number; value: Promise<ReturnType<typeof buildWordcloudResults>> }>();
export function getSharedResults(store = getWordcloudStore(), ttlMs = 2500) {
  const key = getWordcloudPrefix();
  const now = Date.now();
  const hit = resultsCache.get(key);
  if (hit && hit.expiresAt > now) return hit.value;
  if (resultsCache.size >= 32) resultsCache.clear();
  const value = getResults(store).catch((error) => {
    if (resultsCache.get(key)?.value === value) resultsCache.delete(key);
    throw error;
  });
  resultsCache.set(key, { expiresAt: now + ttlMs, value });
  return value;
}
export function forgetSharedResults() {
  resultsCache.delete(getWordcloudPrefix());
}

export async function getResults(store = getWordcloudStore()) {
  const [event, questions, answers] = await Promise.all([
    getEventConfig(store),
    getQuestions(store),
    getAnswers(store),
  ]);
  return buildWordcloudResults(event, questions, answers);
}

export async function upsertQuestion(
  store: ReturnType<typeof getWordcloudStore>,
  input: Partial<WordcloudQuestion>,
) {
  const now = new Date().toISOString();
  const id = clean(input.id, 40) || crypto.randomUUID();
  const question: WordcloudQuestion = {
    id,
    order: Math.max(1, Math.min(99, Number(input.order) || 1)),
    title: clean(input.title, 160),
    helper: clean(input.helper, 220),
    isActive: input.isActive !== false,
    maxAnswersPerSession: 1,
    updatedAt: now,
  };
  if (!question.title) throw new Error("Soru başlığı gerekli");
  await store.setJSON(questionKey(id), question);
  return question;
}

export async function logAdminAction(
  store: ReturnType<typeof getWordcloudStore>,
  action: string,
  payload: Record<string, unknown>,
) {
  await store.setJSON(adminActionKey(), {
    id: crypto.randomUUID(),
    action,
    payload,
    createdAt: new Date().toISOString(),
  });
}
