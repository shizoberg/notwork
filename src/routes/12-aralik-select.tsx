import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { FiveTables } from "@/components/FiveTables";
import { selectEvent } from "@/lib/select-event";
import "@/launch-space.css";

export const Route = createFileRoute("/12-aralik-select")({
  head: () => ({ meta: [{ title: "nodes x select point · 12 Aralık" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: SelectExperience,
});

const storageKey = `notwork:${selectEvent.slug}:session`;
const schedule = [
  ["15.00", "Açılış ve kısa kayıt"],
  ["Kayıttan sonra", "Notwork Five’da kendi problem masanı aç veya açık bir masaya katıl"],
  ["Masada", "Dört kişiyle beş dakikalık turlarda çözüm üret"],
];

async function entryRequest(action: string, fields: Record<string, unknown>) {
  const response = await fetch("/api/event-products/network", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ event: selectEvent.slug, action, ...fields }),
  });
  if (response.status === 401 && action === "launchDeviceResume") return "";
  if (!response.ok) throw new Error(await response.text());
  const { accessToken } = await response.json();
  if (typeof accessToken !== "string" || !accessToken) throw new Error("Oturum açılamadı.");
  return accessToken;
}

function remember(token: string) {
  try { localStorage.setItem(storageKey, token); } catch { /* Device cookie remains available. */ }
}

function SelectExperience() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function resume() {
    setLoading(true);
    setError("");
    let saved = "";
    try { saved = localStorage.getItem(storageKey) || ""; } catch { /* Try the device cookie. */ }
    try {
      const session = await entryRequest("launchDeviceResume", { accessToken: saved });
      if (session) remember(session);
      setToken(session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Oturum yüklenemedi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void resume(); }, []);

  async function register(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const session = await entryRequest("launchGuest", {
        firstName: String(form.get("name") || "").trim(),
        intro: String(form.get("intro") || "").trim(),
        eventConsent: form.get("consent") === "on",
      });
      remember(session);
      setToken(session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kayıt tamamlanamadı.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="launch-space" style={{ minHeight: token ? "auto" : undefined }}>
        <header className="ls-header">
          <a className="ls-brand" href={selectEvent.path}>nodes x select point</a>
          <span className="ls-demo">12 Aralık · 15.00</span>
        </header>
        <main className="ls-main" style={{ paddingBottom: 28 }}>
          <div className="ls-program-ticker" aria-label="Etkinlik akışı">
            <div className="ls-program-track">
              {[false, true].map((copy) => (
                <div key={String(copy)} className="ls-program-items" aria-hidden={copy || undefined}>
                  {schedule.map(([time, label]) => <span key={time}>{time} · {label}</span>)}
                </div>
              ))}
            </div>
          </div>
          {!token && (
            <div className="ls-event-header">
              <div className="ls-event-cover ls-select-cover">
                <img src="/brand/notwork-event-cover.png" alt="Notwork etkinliğinde sahneyi izleyen katılımcılar" />
              </div>
            </div>
          )}
          {loading ? <p role="status">Oturum kontrol ediliyor…</p> : !token && (
            <form className="ls-form ls-panel ls-entry-form" onSubmit={register}>
              <h1>Kendini tanıt</h1>
              <label>Adın ve soyadın<input name="name" autoComplete="name" required maxLength={100} /></label>
              <label>Kendini nasıl tanımlarsın?<textarea name="intro" required maxLength={500} placeholder="Kendinden ve ilgilendiğin konulardan kısaca bahset." /></label>
              <label className="ls-check"><input type="checkbox" name="consent" required /><span>Bilgilerimin etkinlik ve Five deneyimi için kullanılmasını kabul ediyorum. <a href="/kvkk" target="_blank" rel="noreferrer">Aydınlatma metni</a></span></label>
              <button className="ls-primary" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydol ve Five’a geç"}</button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </main>
      </div>
      {token && <FiveTables entry={{ selection: { event: selectEvent.slug }, accessToken: token, path: selectEvent.path }} />}
    </>
  );
}
