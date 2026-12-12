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

const extraQuestions = [
  { key: "jobTitle", label: "Unvanın veya yaptığın iş", max: 100 },
  { key: "offersDetail", label: "Neler paylaşabilir veya hangi konuda destek olabilirsin?", max: 500 },
  { key: "needs", label: "Bu buluşmada ne arıyorsun?", max: 500 },
] as const;
const totalSteps = extraQuestions.length + 3;
const emptyDetails = { jobTitle: "", offersDetail: "", needs: "" };

function SelectExperience() {
  const [token, setToken] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [intro, setIntro] = useState("");
  const [details, setDetails] = useState(emptyDetails);
  const [profile, setProfile] = useState({ name: "", intro: "", ...emptyDetails });
  const extra = extraQuestions[step - 2];
  const [tab, setTab] = useState<"space" | "five">("space");
  const [editing, setEditing] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [returnCode, setReturnCode] = useState("");
  const [returnName, setReturnName] = useState("");
  const [personalCode, setPersonalCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const fullReturnCode = profile.name.replace(/\s+/g, "").toLocaleLowerCase("tr-TR") + personalCode;
  const combinedReturnCode = /^(.+?)([0-9]{8})$/.exec(returnCode.trim());
  const legacyReturnCode = /^(?:[0-9]{8}|[a-f0-9-]{36})$/.test(returnCode.trim());
  const [copied, setCopied] = useState(false);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!entered) return;
    const timeout = window.setTimeout(() => setEntered(false), 850);
    return () => window.clearTimeout(timeout);
  }, [entered]);

  async function recover(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const session = await entryRequest("selectRecover", { firstName: legacyReturnCode ? returnName.trim() : combinedReturnCode?.[1], returnCode: legacyReturnCode ? returnCode.trim() : combinedReturnCode?.[2] });
      if (!session) throw new Error("Dönüş kodu bulunamadı. Kodu kontrol edip tekrar dene.");
      accept(session);
      setReturnCode("");
      setRecovering(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Oturum açılamadı.");
    } finally {
      setBusy(false);
    }
  }

  function openTab(next: "space" | "five") {
    setTab(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function accept(registration: { accessToken: string; profile: { firstName: string; lastName: string }; intro?: string; jobTitle?: string; offersDetail?: string; needs?: string }) {
    if (!registration.accessToken) throw new Error("Oturum açılamadı.");
    remember(registration.accessToken);
    setToken(registration.accessToken);
    setProfile({
      name: [registration.profile.firstName, registration.profile.lastName].filter(Boolean).join(" "),
      intro: registration.intro || "",
      jobTitle: registration.jobTitle || "",
      offersDetail: registration.offersDetail || "",
      needs: registration.needs || "",
    });
  }

  async function updateProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await entryRequest("launchProfileUpdate", { accessToken: token, firstName: name.trim(), intro: intro.trim(), ...details });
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
    if (step < totalSteps - 1) {
      if (!(step === 0 ? name : extra ? details[extra.key] : intro).trim()) {
        setError("Devam etmek için bu alanı doldur.");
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
        ...details,
        eventConsent: form.get("consent") === "on",
      });
      accept(session);
      setEntered(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Kayıt tamamlanamadı.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      {entered && <div className="ls-select-entered" role="status"><span>select point</span></div>}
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
              <img src="/brand/select-point-cover.webp" alt="" />
              <span className="ls-select-avatar">select</span>
            </div>
          </div>
          </>)}
          {loading ? <p role="status">Oturum kontrol ediliyor…</p> : !token && (recovering ? (
            <form className="ls-form ls-panel ls-entry-form" onSubmit={recover}>
              <h1>Kaydıma dön</h1>
              <label>Dönüş kodun<input required type="password" autoComplete="off" maxLength={108} value={returnCode} onChange={(e) => setReturnCode(e.target.value)} /></label>
              {legacyReturnCode && <label>Adın ve soyadın<input required autoComplete="name" maxLength={100} value={returnName} onChange={(e) => setReturnName(e.target.value)} /></label>}
              <button className="ls-primary" disabled={busy}>{busy ? "Açılıyor…" : "Oturumu aç"}</button>
              <button type="button" className="ls-secondary" disabled={busy} onClick={() => { setError(""); setRecovering(false); }}>Kayıt ekranına dön</button>
              {error && <p role="alert">{error}</p>}
            </form>
          ) : (
            <form className="ls-form ls-panel ls-entry-form" onSubmit={register}>
              <div className="ls-word-progress ls-select-progress">
                <div><span>Adım {step + 1} / {totalSteps}</span><strong>{Math.round((step / totalSteps) * 100)}%</strong></div>
                <div role="progressbar" aria-label="Kayıt ilerlemesi" aria-valuemin={0} aria-valuemax={totalSteps} aria-valuenow={step}>
                  <span style={{ width: `${(step / totalSteps) * 100}%` }} />
                </div>
              </div>
              <h1>{step === 0 ? "Hoş geldin" : step === 1 ? "Kendini tanıt" : extra ? "Profilini tamamla" : "Select Point’e hazırsın"}</h1>
              {step === 0 && <label>Adın ve soyadın<input autoComplete="name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} /></label>}
              {step === 1 && <label>Kendini nasıl tanımlarsın?<textarea required maxLength={500} value={intro} onChange={(event) => setIntro(event.target.value)} placeholder="Kendinden ve ilgilendiğin konulardan kısaca bahset." /></label>}
              {extra && <label>{extra.label}<textarea required maxLength={extra.max} rows={extra.key === "jobTitle" ? 1 : 2} placeholder={extra.key === "jobTitle" ? "Örn. Ürün tasarımcısı, öğrenci veya kurucu" : undefined} value={details[extra.key]} onChange={(event) => setDetails({ ...details, [extra.key]: event.target.value })} /></label>}
              {step === totalSteps - 1 && <label className="ls-check"><input type="checkbox" name="consent" required /><span>Adımın ve tanıtımımın etkinlik katılımcılarına görünmesini, bilgilerimin Five için kullanılmasını kabul ediyorum. <a href="/kvkk" target="_blank" rel="noreferrer">Aydınlatma metni</a></span></label>}
              <button className="ls-primary" disabled={busy}>{busy ? "Kaydediliyor…" : step === totalSteps - 1 ? "Select Point’e giriş yap" : "Devam et"}</button>
              {step === 0 && <button type="button" className="ls-secondary" onClick={() => { setError(""); setRecovering(true); }}>Kaydım var</button>}
              {step > 0 && <button type="button" className="ls-secondary" disabled={busy} onClick={() => { setError(""); setStep(step - 1); }}>Geri</button>}
            </form>
          ))}
          {token && tab === "space" && <>
            <section className="ls-panel ls-select-profile">
              <div className="ls-select-profile-heading"><h2>{profile.name}</h2><button className="ls-secondary" aria-label="Profilimi düzenle" onClick={() => {
                setName(profile.name);
                setIntro(profile.intro);
                setDetails({ jobTitle: profile.jobTitle, offersDetail: profile.offersDetail, needs: profile.needs });
                setError("");
                setEditing(true);
              }}><Pencil size={14} /> Düzenle</button></div>

              <details className="ls-select-return-code" onToggle={async (event) => {
                if (!event.currentTarget.open || personalCode) return;
                setCodeError("");
                try { setPersonalCode((await entryRequest("selectReturnCode", { accessToken: token })).code); }
                catch (cause) { setCodeError(cause instanceof Error ? cause.message : "Kod alınamadı."); }
              }}>
                <summary>Dönüş kodum</summary>
                <p>Yeni tarayıcıda veya gizli sekmede “Kaydım var”ı seçip bu kodu tek parça olarak gir. Kodu kimseyle paylaşma.</p>
                {codeError && <p role="alert">{codeError}</p>}
                {personalCode && <>
                  <input aria-label="Kişisel dönüş kodun" readOnly value={fullReturnCode} onFocus={(e) => e.currentTarget.select()} />
                  <button type="button" className="ls-secondary" onClick={async () => {
                    try { await navigator.clipboard.writeText(fullReturnCode); setCopied(true); }
                    catch { setCopied(false); }
                  }}>{copied ? "Kopyalandı" : "Kodu kopyala"}</button>
                </>}
              </details>
            </section>
            <Dialog open={editing} onOpenChange={(open) => { if (!busy) { setEditing(open); setError(""); } }}>
            <DialogContent className="launch-space ls-select-editor">
            <DialogTitle>Profil bilgilerin</DialogTitle>
            <form className="ls-profile-editor" onSubmit={updateProfile}>
              <label>Ad soyad<input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></label>
              <label>Kendini tanıt<textarea required maxLength={500} value={intro} onChange={(e) => setIntro(e.target.value)} /></label>
              {extraQuestions.map(({ key, label, max }) => <label key={key}>{label}<textarea rows={2} maxLength={max} value={details[key]} onChange={(e) => setDetails({ ...details, [key]: e.target.value })} /></label>)}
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
          {error && !editing && !recovering && <p role="alert">{error}</p>}
        </main>
        {token && tab === "five" && <>
          <div className="ls-select-back"><button className="ls-secondary" aria-label="My Space’e dön" onClick={() => openTab("space")}><ArrowLeft size={15} /> Dön</button></div>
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
