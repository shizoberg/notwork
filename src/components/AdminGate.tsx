import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { adminSession, onAdminPasswordNeeded, onAdminSignedOut } from "@/lib/admin-api";
import "@/admin.css";

// The server ends an idle session after 30 minutes, but pages that refresh themselves keep it
// alive. So the browser also counts, from the last real key press or tap in any admin tab.
const idleMs = 30 * 60_000;
const activeKey = "notwork-admin-active";

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Şu an bağlanılamıyor. Tekrar dene.";

export function AdminGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<"checking" | "out" | "in">("checking");
  const [secondStep, setSecondStep] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const check = () =>
      adminSession
        .status()
        .then((session) => {
          setSecondStep(session.secondStep);
          setState(session.authenticated ? "in" : "out");
        })
        .catch((error) => {
          setNotice(messageOf(error));
          setState("out");
        });
    void check();
    // A page restored by the back button must not show the panel after signing out.
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) void check();
    };
    window.addEventListener("pageshow", restored);
    const stop = onAdminSignedOut((expired) => {
      setNotice(expired ? "Oturumun kapandı. Devam etmek için yeniden giriş yap." : "");
      setState("out");
    });
    return () => {
      stop();
      window.removeEventListener("pageshow", restored);
    };
  }, []);

  useEffect(() => {
    if (state !== "in") return;
    let written = 0;
    const active = () => {
      if (Date.now() - written < 15_000) return;
      written = Date.now();
      localStorage.setItem(activeKey, String(written));
    };
    active();
    const timer = window.setInterval(() => {
      if (Date.now() - Number(localStorage.getItem(activeKey)) > idleMs)
        void adminSession.logout().catch(() => {});
    }, 30_000);
    window.addEventListener("pointerdown", active);
    window.addEventListener("keydown", active);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pointerdown", active);
      window.removeEventListener("keydown", active);
    };
  }, [state]);

  if (state === "checking")
    return (
      <main className="adm-checking" aria-busy="true">
        <span className="adm-wordmark">notwork</span>
        <p role="status">Oturum kontrol ediliyor</p>
      </main>
    );
  if (state === "out")
    return <AdminLogin secondStep={secondStep} notice={notice} onSignedIn={() => setState("in")} />;
  return (
    <>
      {children}
      <PasswordDialog />
    </>
  );
}

function AdminLogin({
  secondStep,
  notice,
  onSignedIn,
}: {
  secondStep: boolean;
  notice: string;
  onSignedIn: () => void;
}) {
  const [error, setError] = useState(notice);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true);
    setError("");
    try {
      await adminSession.login(String(values.get("password")), String(values.get("code") || ""));
      onSignedIn();
    } catch (caught) {
      setError(messageOf(caught));
      form.reset();
      form.querySelector<HTMLInputElement>("[name=password]")?.focus();
      setBusy(false);
    }
  }

  return (
    <main className="adm-login">
      <div className="adm-login-brand" aria-hidden="true">
        <span className="adm-wordmark">notwork</span>
      </div>
      <form method="post" onSubmit={submit}>
        <h1>Yönetim paneli</h1>
        <p className="adm-login-text">Etkinlikler, üyeler ve analizler bu girişin arkasında.</p>
        {/* Gives password managers a name to save the password under. */}
        <input
          type="text"
          name="username"
          autoComplete="username"
          defaultValue="notwork-admin"
          readOnly
          hidden
        />
        <PasswordField label="Şifre" describedBy={error ? "adm-login-error" : undefined} />
        {secondStep && (
          <label className="adm-field">
            Doğrulama kodu
            <input
              name="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9 ]{6,7}"
              maxLength={7}
              placeholder="6 haneli kod"
            />
          </label>
        )}
        {error && (
          <p role="alert" id="adm-login-error" className="adm-login-error">
            {error}
          </p>
        )}
        <button type="submit" className="adm-go" disabled={busy}>
          {busy ? "Giriş yapılıyor" : "Giriş yap"}
        </button>
        <p className="adm-login-foot">
          Beş yanlış denemeden sonra giriş 15 dakika kapanır.
        </p>
        <p className="adm-login-foot">
          <a href="/">Siteye dön</a>
        </p>
      </form>
    </main>
  );
}

function PasswordField({ label, describedBy }: { label: string; describedBy?: string }) {
  const [shown, setShown] = useState(false);
  return (
    <label className="adm-field">
      {label}
      <span className="adm-password">
        <input
          name="password"
          type={shown ? "text" : "password"}
          required
          autoFocus
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={512}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          onClick={() => setShown(!shown)}
          aria-label={shown ? "Şifreyi gizle" : "Şifreyi göster"}
        >
          {shown ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </span>
    </label>
  );
}

/** Asks for the password again before sensitive actions; several waiting requests share one ask. */
function PasswordDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const waiting = useRef<Array<(confirmed: boolean) => void>>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);

  const finish = useCallback((confirmed: boolean) => {
    for (const resolve of waiting.current.splice(0)) resolve(confirmed);
    setOpen(false);
    dialog.current?.close();
  }, []);

  useEffect(() => {
    const stop = onAdminPasswordNeeded(
      () =>
        new Promise<boolean>((resolve) => {
          waiting.current.push(resolve);
          setError("");
          setOpen(true);
          if (!dialog.current?.open) dialog.current?.showModal();
        }),
    );
    return () => {
      stop();
      finish(false);
    };
  }, [finish]);

  return (
    <dialog
      ref={dialog}
      className="adm-dialog"
      aria-labelledby="adm-dialog-title"
      onClose={() => finish(false)}
    >
      {open && (
        <form
          method="post"
          onSubmit={async (event) => {
            event.preventDefault();
            const form = event.currentTarget;
            setBusy(true);
            setError("");
            try {
              await adminSession.verify(String(new FormData(form).get("password")));
              finish(true);
            } catch (caught) {
              setError(messageOf(caught));
              form.reset();
            } finally {
              setBusy(false);
            }
          }}
        >
          <h2 id="adm-dialog-title">Şifreni doğrula</h2>
          <p>
            Bu işlem kişi verilerini veya hesapları etkiliyor. Doğrulama 10 dakika geçerli kalır.
          </p>
          <PasswordField label="Şifre" describedBy={error ? "adm-dialog-error" : undefined} />
          {error && (
            <p role="alert" id="adm-dialog-error" className="adm-login-error">
              {error}
            </p>
          )}
          <div className="adm-dialog-actions">
            <button type="button" className="adm-quiet" onClick={() => finish(false)}>
              Vazgeç
            </button>
            <button type="submit" className="adm-go" disabled={busy}>
              {busy ? "Doğrulanıyor" : "Doğrula"}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
