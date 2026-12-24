import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";

// notwork kulis: guests write what they lived without a name, the team approves,
// approved stories go on the stage screen. Nothing about the writer is stored.
const passwordHash =
  process.env.ADMIN_PASSWORD_HASH ||
  "bffc46786cfaa3b08499a75d77b037dff9a14f362ab183f72e2ea7bcce0454ee";
const maxStories = 500;

type Story = {
  id: string;
  text: string;
  status: "new" | "approved" | "rejected";
  createdAt: string;
};
type State = { open: boolean; live: string | null };

function validPassword(value: unknown) {
  if (typeof value !== "string") return false;
  const actual = Buffer.from(createHash("sha256").update(value).digest("hex"));
  const expected = Buffer.from(passwordHash);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

const cleanText = (value: unknown) =>
  typeof value === "string"
    ? value
        .replace(/[\r\t ]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim()
    : "";
const validId = (value: unknown): value is string =>
  typeof value === "string" && /^[0-9a-f-]{36}$/.test(value);
const fail = (message: string, status = 400) => new Response(message, { status });
const reply = (body: unknown) =>
  Response.json(body, { headers: { "cache-control": "no-store, private" } });

export default async (request: Request) => {
  if (request.method !== "POST") return fail("Method not allowed", 405);
  if (Number(request.headers.get("content-length") || 0) > 8_000) return fail("Çok uzun", 413);

  // Previews keep their own stories, so trying the screens never touches the real night.
  const live = /^(www\.)?notwork\.me$/.test(new URL(request.url).hostname);
  const store = getStore({
    name: live ? "kulis-stories" : "kulis-stories-demo",
    consistency: "strong",
  });
  const keyOf = (id: string) => `stories/${id}.json`;
  const readState = async (): Promise<State> =>
    ((await store.get("state.json", { type: "json" })) as State | null) || {
      open: false,
      live: null,
    };
  const readStory = async (id: string) =>
    (await store.get(keyOf(id), { type: "json" })) as Story | null;

  try {
    const input = (await request.json()) as Record<string, unknown>;

    if (input.action === "stage") {
      const state = await readState();
      const story = state.live ? await readStory(state.live) : null;
      return reply({
        open: state.open,
        text: story?.status === "approved" ? story.text : null,
      });
    }

    if (input.action === "submit") {
      if (!(await readState()).open) return fail("Yazma şu an kapalı.", 403);
      const text = cleanText(input.text);
      if (text.length < 20) return fail("Biraz daha anlat, en az 20 karakter.");
      if (text.length > 600) return fail("En fazla 600 karakter yazabilirsin.");
      if (/\S+@\S+\.\S+/.test(text) || /(?:\d[\s().-]?){10,}/.test(text))
        return fail("Telefon veya e-posta yazma.");
      const { blobs } = await store.list({ prefix: "stories/" });
      if (blobs.length >= maxStories) return fail("Bu gecelik yer doldu.", 429);
      const story: Story = {
        id: randomUUID(),
        text,
        status: "new",
        createdAt: new Date().toISOString(),
      };
      await store.setJSON(keyOf(story.id), story);
      // Only the writer gets this id, it lets them take the story back.
      return reply({ id: story.id });
    }

    if (input.action === "withdraw") {
      if (!validId(input.id)) return fail("Yazı bulunamadı", 404);
      await store.delete(keyOf(input.id));
      return reply({ ok: true });
    }

    if (!validPassword(input.password)) return fail("Şifre hatalı", 401);

    if (input.action === "list") {
      const { blobs } = await store.list({ prefix: "stories/" });
      const stories = (
        await Promise.all(blobs.map(({ key }) => store.get(key, { type: "json" })))
      ).filter(Boolean) as Story[];
      stories.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
      return reply({ stories, state: await readState() });
    }

    if (input.action === "update") {
      const story = validId(input.id) ? await readStory(input.id) : null;
      if (!story) return fail("Yazı geri çekilmiş", 404);
      const status = input.status;
      if (status !== "new" && status !== "approved" && status !== "rejected")
        return fail("Geçersiz durum");
      const text = input.text === undefined ? story.text : cleanText(input.text).slice(0, 600);
      if (!text) return fail("Yazı boş olamaz");
      await store.setJSON(keyOf(story.id), { ...story, status, text });
      return reply({ ok: true });
    }

    if (input.action === "show") {
      const state = await readState();
      if (input.id === null) await store.setJSON("state.json", { ...state, live: null });
      else {
        const story = validId(input.id) ? await readStory(input.id) : null;
        if (story?.status !== "approved") return fail("Önce yazıyı onayla");
        await store.setJSON("state.json", { ...state, live: story.id });
      }
      return reply({ ok: true });
    }

    if (input.action === "open") {
      await store.setJSON("state.json", { ...(await readState()), open: input.open === true });
      return reply({ ok: true });
    }

    if (input.action === "clear") {
      if (input.confirm !== "SİL") return fail("Silme onayı gerekli");
      await store.setJSON("state.json", { open: false, live: null });
      const { blobs } = await store.list({ prefix: "stories/" });
      await Promise.all(blobs.map(({ key }) => store.delete(key)));
      return reply({ deleted: blobs.length });
    }

    return fail("Geçersiz istek");
  } catch (error) {
    // The story itself is never logged.
    console.error("kulis error", error instanceof Error ? error.name : "unknown");
    return fail("Şu an olmadı, tekrar dene.", 500);
  }
};

export const config: Config = { path: "/api/kulis" };
