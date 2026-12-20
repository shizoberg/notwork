import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { useState } from "react";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/on-basvuru")({
  head: () =>
    createNoIndexSeo({
      title: "notwork ön başvuru",
      description: "20 Ocak Ankara, 24 Ocak İzmir ve Futurebuilders için ön başvuru.",
      path: "/on-basvuru",
    }),
  component: PreApplication,
});

const events = [
  { id: "20-ocak-ankara-2027", label: "20 Ocak · Ankara", detail: "notwork Ankara" },
  { id: "24-ocak-izmir-2027", label: "24 Ocak · İzmir", detail: "notwork İzmir" },
  { id: "futurebuilders-2027", label: "Futurebuilders", detail: "Davetli girişimcilere özel etkinlik" },
];

const field =
  "mt-1.5 w-full rounded-2xl border border-foreground/10 bg-white px-4 py-3 text-sm outline-none focus:border-primary";

function PreApplication() {
  const [picked, setPicked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/pre-application", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          events: picked,
          name: f.get("name"),
          email: f.get("email"),
          phone: f.get("phone"),
          city: f.get("city"),
          title: f.get("title"),
          company: f.get("company"),
          work: f.get("work"),
          link: f.get("link"),
          consent: f.get("consent") === "on",
          marketing: f.get("marketing") === "on",
        }),
      });
      if (!res.ok) throw new Error((await res.text()) || "Başvuru alınamadı");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Başvuru alınamadı");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-[100svh] bg-[#eef7f8] px-4 pb-36 pt-6 text-foreground">
      <section className="mx-auto w-full max-w-lg rounded-[2rem] border border-white/80 bg-white/75 p-5 shadow-[0_30px_90px_rgba(16,35,39,.12)] backdrop-blur-2xl sm:p-7">
        <header className="flex items-center justify-between">
          <Link to="/" className="font-brand text-xl">
            notwork
          </Link>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-[10px] font-black uppercase tracking-[.18em] text-primary-deep">
            ön başvuru
          </span>
        </header>

        {done ? (
          <div className="py-14 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-primary text-white">
              <Check className="h-7 w-7" />
            </div>
            <h1 className="mt-6 font-display text-3xl font-black tracking-[-.04em]">Başvurun alındı</h1>
            <p className="mt-3 text-sm text-foreground/60">
              Etkinlik yaklaştığında detaylar ve biletin e-postana gelecek. Diğer etkinlikler için notwork.me ve
              @notwork.ntw'yi takip edebilirsin.
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 grid gap-5">
            <div>
              <h1 className="font-display text-4xl font-black leading-[.95] tracking-[-.05em]">
                Sıradaki notwork'e ön başvuru
              </h1>
              <p className="mt-3 text-sm text-foreground/60">
                Katılımcılar seçilir, biletler e-postayla gönderilir. Yaptığın işleri ne kadar net anlatırsan seni o
                kadar doğru kişilerle buluştururuz.
              </p>
            </div>

            <fieldset>
              <legend className="text-xs font-black uppercase tracking-[.16em] text-foreground/50">
                Hangi etkinliğe katılmak istersin
              </legend>
              <div className="mt-2 grid gap-2">
                {events.map((ev) => {
                  const on = picked.includes(ev.id);
                  return (
                    <button
                      type="button"
                      key={ev.id}
                      aria-pressed={on}
                      onClick={() => setPicked(on ? picked.filter((x) => x !== ev.id) : [...picked, ev.id])}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${on ? "border-primary bg-primary/10" : "border-foreground/10 bg-white"}`}
                    >
                      <span>
                        <b className="block text-sm">{ev.label}</b>
                        <span className="text-xs text-foreground/55">{ev.detail}</span>
                      </span>
                      <span className={`grid h-6 w-6 place-items-center rounded-full border ${on ? "border-primary bg-primary text-white" : "border-foreground/20"}`}>
                        {on && <Check className="h-4 w-4" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="text-sm font-semibold">
              Ad soyad
              <input name="name" required minLength={2} maxLength={80} className={field} autoComplete="name" />
            </label>
            <label className="text-sm font-semibold">
              E-posta
              <input name="email" type="email" required maxLength={120} className={field} autoComplete="email" />
            </label>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Telefon <span className="font-normal text-foreground/45">· isteğe bağlı</span>
                <input name="phone" type="tel" maxLength={30} className={field} autoComplete="tel" />
              </label>
              <label className="text-sm font-semibold">
                Şehir
                <input name="city" maxLength={40} className={field} />
              </label>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Unvan
                <input name="title" maxLength={100} className={field} placeholder="Kurucu, tasarımcı…" />
              </label>
              <label className="text-sm font-semibold">
                Şirket / girişim
                <input name="company" maxLength={100} className={field} />
              </label>
            </div>
            <label className="text-sm font-semibold">
              Yaptığın işler
              <textarea
                name="work"
                required
                minLength={10}
                maxLength={1200}
                rows={5}
                className={field}
                placeholder="Ne üzerinde çalışıyorsun, neler ürettin, etkinlikte kimlerle tanışmak istiyorsun?"
              />
            </label>
            <label className="text-sm font-semibold">
              Bağlantı <span className="font-normal text-foreground/45">· LinkedIn, web sitesi, Instagram</span>
              <input name="link" maxLength={200} className={field} placeholder="https://" />
            </label>

            <label className="flex gap-3 text-xs text-foreground/65">
              <input type="checkbox" name="consent" required className="mt-0.5 h-4 w-4 accent-[var(--primary)]" />
              <span>
                Bilgilerimin başvuru değerlendirmesi ve etkinlik iletişimi için işlenmesine dair{" "}
                <Link to="/kvkk" className="underline">
                  aydınlatma metnini
                </Link>{" "}
                okudum.
              </span>
            </label>
            <label className="flex gap-3 text-xs text-foreground/65">
              <input type="checkbox" name="marketing" className="mt-0.5 h-4 w-4" />
              <span>notwork'ün diğer etkinliklerinden e-postayla haberdar olmak istiyorum.</span>
            </label>

            {error && (
              <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              disabled={busy || !picked.length}
              className="flex items-center justify-center gap-2 rounded-full bg-foreground px-6 py-4 text-sm font-black text-white disabled:opacity-40"
            >
              {busy ? "Gönderiliyor…" : picked.length ? "Ön başvuruyu gönder" : "Önce bir etkinlik seç"}
              {!busy && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
