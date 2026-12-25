import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { EventPollAdmin } from "@/components/EventPollAdmin";
import { adminRequest } from "@/lib/admin-api";
import { createNoIndexSeo } from "@/lib/seo";
import { novemberEventSlug } from "@/lib/event-poll";
import { NodeMark } from "./launch-space";
import "@/launch-space.css";
export const Route = createFileRoute("/launch-space-kontrol")({
  head: () =>
    createNoIndexSeo({
      title: "launchspace · organizatör",
      description: "Yerel etkinlik kontrolü",
      path: "/launch-space-kontrol",
    }),
  component: Control,
});
function Control() {
  return (
    <AdminGate>
      <Panel />
    </AdminGate>
  );
}
function Panel() {
  const [active, setActive] = useState(false),
    [error, setError] = useState(""),
    [count, setCount] = useState<number | null>(null),
    [busy, setBusy] = useState(false);
  async function request(action: string) {
    return adminRequest<{
      registrations: unknown[];
      matching: { status: string };
    }>("/api/admin/event-products/network", { action, event: novemberEventSlug });
  }
  async function load() {
    const r = await request("list");
    setCount(r.registrations.length);
    setActive(true);
  }
  useEffect(() => {
    void load().catch((e) => setError(e.message));
    // Loads once after signing in; the button refreshes it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="launch-space">
      <header className="ls-header">
        <span className="ls-brand">
          <NodeMark />
          launchspace
        </span>
        <span className="ls-demo">ORGANİZATÖR</span>
      </header>
      <main className="ls-main">
        <h1>Topluluk hazır mı?</h1>
        {active && (
          <>
            <div className="ls-panel">
              <p className="ls-eyebrow">14 KASIM · 18.00 ETKİNLİK · 19.00 SUNUMLAR · DEMO</p>
              <h2>{count} katılımcı</h2>
              <div className="ls-actions">
                <button
                  className="ls-secondary"
                  onClick={() => void load().catch((e) => setError(e.message))}
                >
                  Katılımcıları yenile
                </button>
                <button
                  disabled={busy}
                  className="ls-primary"
                  onClick={async () => {
                    setBusy(true);
                    setError("");
                    try {
                      let r = await request("startMatching");
                      while (r.matching.status === "running") r = await request("processMatching");
                      await load();
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "Eşleşme başlatılamadı");
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  {busy ? "Eşleştiriliyor…" : "Herkes hazır · eşleştir"}
                </button>
              </div>
              <p className="ls-caption">
                Aktif eşleşmeler korunur. Yeni katılımcılar ortak havuza katılır.
              </p>
            </div>
            <EventPollAdmin event={novemberEventSlug} />
          </>
        )}
        {error ? (
          <p className="ls-error" role="alert">
            {error}
          </p>
        ) : null}
        <a href="/launch-space" className="ls-back">
          Katılımcı ekranı ↗
        </a>
        <a href="/admin" className="ls-back">
          Genel admin paneli ↗
        </a>
      </main>
    </div>
  );
}
