import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, Network, Pencil, UserRound } from "lucide-react";
import { LaunchSpaceArea } from "@/components/launch-space/LaunchSpaceArea";
import { defaultExperienceFlow } from "@/lib/launch-flow";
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
  if (response.status === 401 && action === "launchDeviceResume") return null;
  if (!response.ok) throw new Error(await response.text());
  return response.json();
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
  const [profile, setProfile] = useState({ name: "", intro: "" });
  const [tab, setTab] = useState<"space" | "five">("space");
  const [editing, setEditing] = useState(false);

  function openTab(next: "space" | "five") {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function accept(registration: { accessToken: string; profile: { firstName: string; lastName: string }; intro?: string }) {
    if (!registration.accessToken) throw new Error("Oturum açılamadı.");
    remember(registration.accessToken);
    setToken(registration.accessToken);
    setProfile({
      name: [registration.profile.firstName, registration.profile.lastName].filter(Boolean).join(" "),
      intro: registration.intro || "",
    });
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await entryRequest("launchProfileUpdate", { accessToken: token, firstName: name.trim(), intro: intro.trim() });
      accept(result.registration);
      setEditing(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Profil kaydedilemedi.");
    } finally {
      setBusy(false);
    }
  }

  async function resume() {
    setLoading(true);
    setError("");
    let saved = "";
    try { saved = localStorage.getItem(storageKey) || ""; } catch { /* Try the device cookie. */ }
    try {
      const session = await entryRequest("launchDeviceResume", { accessToken: saved });
      if (session) accept(session);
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
      accept(session);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kayıt tamamlanamadı.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className={token ? "launch-space ls-select-joined" : "launch-space"}>
        <header className="ls-header">
          <a className="ls-brand" href={selectEvent.path}>nodes x select point</a>
          <span className="ls-demo">12 Aralık · 15.00</span>
        </header>
        <main className="ls-main ls-select-main">
          {tab === "space" && (<>
          <div className="ls-program-ticker" aria-label="Etkinlik akışı">
            <div className="ls-program-track">
              {[false, true].map((copy) => (
                <div key={String(copy)} className="ls-program-items" aria-hidden={copy || undefined}>
                  {schedule.map(([time, label]) => <span key={time}>{time} · {label}</span>)}
                </div>
              ))}
            </div>
          </div>
          <div className="ls-event-header">
            <div className="ls-event-cover ls-select-cover">
              <span className="ls-select-avatar">select</span>
            </div>
          </div>
          </>)}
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
              {step === 2 && <label className="ls-check"><input type="checkbox" name="consent" required /><span>Adımın ve tanıtımımın etkinlik katılımcılarına görünmesini, bilgilerimin Five için kullanılmasını kabul ediyorum. <a href="/kvkk" target="_blank" rel="noreferrer">Aydınlatma metni</a></span></label>}
              <button className="ls-primary" disabled={busy}>{busy ? "Kaydediliyor…" : step === 2 ? "Kaydol ve My Space’e geç" : "Devam et"}</button>
              {step > 0 && <button type="button" className="ls-secondary" disabled={busy} onClick={() => { setError(""); setStep(step - 1); }}>Geri</button>}
            </form>
          )}
          {token && tab === "space" && <>
            <section className="ls-panel ls-select-profile">
              <h2>{profile.name}</h2>
              <p className="ls-muted">{profile.intro}</p>
              <button className="ls-secondary" onClick={() => {
                setName(profile.name);
                setIntro(profile.intro);
                setError("");
                setEditing(true);
              }}><Pencil size={16} /> Profilimi düzenle</button>
            </section>
            <Dialog open={editing} onOpenChange={(open) => { if (!busy) { setEditing(open); setError(""); } }}>
            <DialogContent className="launch-space ls-select-editor">
            <DialogTitle>Profil bilgilerin</DialogTitle>
            <form className="ls-profile-editor" onSubmit={updateProfile}>
              <label>Ad soyad<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label>Kendini tanıt<textarea required maxLength={500} value={intro} onChange={(e) => setIntro(e.target.value)} /></label>
              {error && <p role="alert">{error}</p>}
              <div className="ls-editor-actions">
                <button className="ls-primary" disabled={busy}>{busy ? "Kaydediliyor…" : "Kaydet"}</button>
                <button type="button" className="ls-secondary" disabled={busy} onClick={() => { setEditing(false); setError(""); }}>Vazgeç</button>
              </div>
            </form>
            </DialogContent>
            </Dialog>
            <section className="ls-panel ls-select-module">
              <h2>nodes.five</h2>
              <p>Kendi masanı oluştur veya var olan bir masaya katıl.</p>
              <button className="ls-primary" onClick={() => openTab("five")}><Network size={18} /> Five’a geç</button>
            </section>
            <LaunchSpaceArea directoryOnly event={selectEvent.slug} token={token} firstName={profile.name}
              goal="" flow={defaultExperienceFlow(selectEvent.slug)} />
          </>}
          {error && !editing && <p role="alert">{error}</p>}
        </main>
        {token && tab === "five" && <>
          <div className="ls-select-back"><button className="ls-secondary" onClick={() => openTab("space")}><ArrowLeft size={17} /> My Space’e dön</button></div>
          <FiveTables entry={{ selection: { event: selectEvent.slug }, accessToken: token, path: selectEvent.path }} />
        </>}
        {token && <nav className="ls-nav ls-select-nav" aria-label="Select etkinlik menüsü">
          <button aria-current={tab === "space" ? "page" : undefined} onClick={() => openTab("space")}><UserRound size={20} /> My Space</button>
          <button aria-current={tab === "five" ? "page" : undefined} onClick={() => openTab("five")}><Network size={20} /> nodes.five</button>
        </nav>}
      </div>
    </>
  );
}
