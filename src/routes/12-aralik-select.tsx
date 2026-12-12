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
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");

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
    setError("");
    if (step < 2) {
      if (!(step === 0 ? name : intro).trim()) {
        setError(step === 0 ? "Adını yaz." : "Kendini kısaca tanıt.");
        return;
      }
      setStep(step + 1);
      return;
    }
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const session = await entryRequest("launchGuest", {
        firstName: name.trim(),
        intro: intro.trim(),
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
                <span className="ls-select-avatar">select</span>
              </div>
            </div>
          )}
          {loading ? <p role="status">Oturum kontrol ediliyor…</p> : !token && (
            <form className="ls-form ls-panel ls-entry-form" onSubmit={register}>
              <div className="ls-word-progress ls-select-progress">
                <div><span>Adım {step + 1} / 3</span><strong>{Math.round((step / 3) * 100)}%</strong></div>
                <div role="progressbar" aria-label="Kayıt ilerlemesi" aria-valuemin={0} aria-valuemax={3} aria-valuenow={step}>
                  <span style={{ width: `${(step / 3) * 100}%` }} />
                </div>
              </div>
              <h1>{["Hoş geldin", "Kendini tanıt", "Five’a hazırsın"][step]}</h1>
              {step === 0 && <label>Adın ve soyadın<input autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>}
              {step === 1 && <label>Kendini nasıl tanımlarsın?<textarea required maxLength={500} value={intro} onChange={(event) => setIntro(event.target.value)} placeholder="Kendinden ve ilgilendiğin konulardan kısaca bahset." /></label>}
              {step === 2 && <label className="ls-check"><input type="checkbox" name="consent" required /><span>Bilgilerimin etkinlik ve Five deneyimi için kullanılmasını kabul ediyorum. <a href="/kvkk" target="_blank" rel="noreferrer">Aydınlatma metni</a></span></label>}
              <button className="ls-primary" disabled={busy}>{busy ? "Kaydediliyor…" : step === 2 ? "Kaydol ve Five’a geç" : "Devam et"}</button>
              {step > 0 && <button type="button" className="ls-secondary" disabled={busy} onClick={() => { setError(""); setStep(step - 1); }}>Geri</button>}
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </main>
      </div>
      {token && <FiveTables entry={{ selection: { event: selectEvent.slug }, accessToken: token, path: selectEvent.path }} />}
    </>
  );
}
