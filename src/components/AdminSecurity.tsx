import { useEffect, useState } from "react";
import { adminSession, type AdminSecurityOverview } from "@/lib/admin-api";

const when = (time: number) =>
  new Date(time).toLocaleString("tr-TR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

const place = (ip: string) => (ip === "unknown" ? "adres bilinmiyor" : ip);

export function AdminSecurity() {
  const [data, setData] = useState<AdminSecurityOverview | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(request: () => Promise<AdminSecurityOverview>) {
    setBusy(true);
    setError("");
    try {
      setData(await request());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Güvenlik bilgisi alınamadı.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    void run(adminSession.overview);
  }, []);

  if (!data)
    return error ? (
      <div role="alert" className="adm-alert">
        <span>{error}</span>
        <button type="button" disabled={busy} onClick={() => void run(adminSession.overview)}>
          Tekrar dene
        </button>
      </div>
    ) : (
      <p className="adm-empty" role="status">
        Yükleniyor
      </p>
    );
  const others = data.sessions.filter((session) => !session.current).length;

  return (
    <div className="adm-security">
      {error && (
        <p role="alert" className="adm-alert">
          {error}
        </p>
      )}
      <section className="adm-panel">
        <h2>Giriş koruması</h2>
        <dl className="adm-facts">
          <div>
            <dt>Şifre kaydı</dt>
            <dd data-ok={data.strongHash}>
              {data.strongHash
                ? "Tuzlanmış scrypt özeti"
                : "Eski tip özet. scripts/admin-password.mjs ile yenisini üret ve Netlify'a gir."}
            </dd>
          </div>
          <div>
            <dt>İkinci adım</dt>
            <dd data-ok={data.secondStep}>
              {data.secondStep
                ? "Doğrulama kodu açık"
                : "Kapalı. Netlify'da ADMIN_TOTP_SECRET tanımlayınca açılır."}
            </dd>
          </div>
          <div>
            <dt>Oturum süresi</dt>
            <dd data-ok>30 dakika işlem yapılmazsa, en geç 8 saatte kapanır</dd>
          </div>
        </dl>
      </section>

      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>Açık oturumlar</h2>
          {others > 0 && (
            <button
              type="button"
              className="adm-quiet"
              disabled={busy}
              onClick={() => void run(adminSession.endOthers)}
            >
              Diğerlerini kapat
            </button>
          )}
        </div>
        <ul className="adm-rows">
          {data.sessions.map((session) => (
            <li key={session.id}>
              <div>
                <strong>{session.device}</strong>
                <span>
                  {place(session.ip)}, giriş {when(session.createdAt)}
                </span>
              </div>
              {session.current ? (
                <em>Bu cihaz</em>
              ) : (
                <button
                  type="button"
                  className="adm-quiet"
                  disabled={busy}
                  aria-label={`${session.device} oturumunu kapat`}
                  onClick={() => void run(() => adminSession.end(session.id))}
                >
                  Kapat
                </button>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="adm-panel">
        <div className="adm-panel-head">
          <h2>İşlem kaydı</h2>
          <button
            type="button"
            className="adm-quiet"
            disabled={busy}
            onClick={() => void run(adminSession.overview)}
          >
            Yenile
          </button>
        </div>
        <p className="adm-note">Girişler ve hassas işlemler 90 gün saklanır. Adresler kısaltılır.</p>
        <ul className="adm-rows">
          {data.audit.map((row, index) => (
            <li key={`${row.at}-${index}`} data-kind={row.kind}>
              <div>
                <strong>{row.text}</strong>
                <span>
                  {row.device}, {place(row.ip)}
                </span>
              </div>
              <time dateTime={new Date(row.at).toISOString()}>{when(row.at)}</time>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
