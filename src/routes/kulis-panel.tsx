import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { kulisRequest, type KulisState, type KulisStory } from "@/lib/kulis";
import { adminSession } from "@/lib/admin-api";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/kulis-panel")({
  head: () =>
    createNoIndexSeo({
      title: "notwork kulis | panel",
      description: "notwork kulis onay paneli",
      path: "/kulis-panel",
    }),
  component: KulisPanel,
});

type Board = { stories: KulisStory[]; state: KulisState };
const tabs = [
  ["new", "Bekleyen"],
  ["approved", "Onaylı"],
  ["rejected", "Reddedilen"],
] as const;

function KulisPanel() {
  return (
    <AdminGate>
      <Panel />
    </AdminGate>
  );
}

function Panel() {
  const [board, setBoard] = useState<Board>();
  const [tab, setTab] = useState<KulisStory["status"]>("new");
  const [editing, setEditing] = useState<{ id: string; text: string }>();
  const [error, setError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const load = useCallback(async () => {
    setBoard(await kulisRequest<Board>({ action: "list" }));
  }, []);
  useEffect(() => {
    const refresh = () =>
      load()
        .then(() => setError(""))
        .catch(() => setError("Bağlantı koptu, tekrar deniyoruz."));
    void refresh();
    const timer = setInterval(refresh, 5000);
    return () => clearInterval(timer);
  }, [load]);

  const act = async (body: Record<string, unknown>) => {
    setError("");
    try {
      await kulisRequest(body);
      await load();
      return true;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Olmadı, tekrar dene.");
      return false;
    }
  };
  if (!board)
    return (
      <main className="ku">
        <h1>kulis paneli</h1>
        <p role={error ? "alert" : "status"} className={error ? "ku-error" : undefined}>
          {error || "Yazılar yükleniyor"}
        </p>
      </main>
    );

  const { stories, state } = board;
  const count = (status: KulisStory["status"]) =>
    stories.filter((story) => story.status === status).length;
  const shown = stories.filter((story) => story.status === tab);

  return (
    <main className="ku ku-panel">
      <h1>kulis paneli</h1>
      <div className="ku-row">
        <button
          type="button"
          role="switch"
          aria-checked={state.open}
          className="ku-switch"
          onClick={() => act({ action: "open", open: !state.open })}
        >
          Yazma {state.open ? "açık" : "kapalı"}
        </button>
        <button
          type="button"
          disabled={!state.live}
          onClick={() => act({ action: "show", id: null })}
        >
          Sahneyi boşalt
        </button>
        <a href="/kulis-sahne" target="_blank" rel="noreferrer">
          Sahne ekranını aç
        </a>
        <button type="button" onClick={() => void adminSession.logout().catch(() => {})}>
          Çıkış yap
        </button>
      </div>
      {error && (
        <p role="alert" className="ku-error">
          {error}
        </p>
      )}
      <div className="ku-row" role="group" aria-label="Yazılar">
        {tabs.map(([key, label]) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => setTab(key)}>
            {label} {count(key)}
          </button>
        ))}
      </div>
      <ul>
        {shown.map((story) => (
          <li key={story.id} data-live={state.live === story.id || undefined}>
            {editing?.id === story.id ? (
              <textarea
                aria-label="Yazıyı düzenle"
                rows={6}
                maxLength={600}
                value={editing.text}
                onChange={(event) => setEditing({ id: story.id, text: event.target.value })}
              />
            ) : (
              <p>{story.text}</p>
            )}
            <div className="ku-row">
              {editing?.id === story.id ? (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      const { id, text } = editing;
                      if (await act({ action: "update", id, text, status: story.status }))
                        setEditing(undefined);
                    }}
                  >
                    Kaydet
                  </button>
                  <button type="button" onClick={() => setEditing(undefined)}>
                    Vazgeç
                  </button>
                </>
              ) : (
                <>
                  {story.status === "approved" && (
                    <button
                      type="button"
                      className="ku-main"
                      onClick={() =>
                        act({ action: "show", id: state.live === story.id ? null : story.id })
                      }
                    >
                      {state.live === story.id ? "Sahneden indir" : "Sahneye çıkar"}
                    </button>
                  )}
                  {story.status !== "approved" && (
                    <button
                      type="button"
                      className="ku-main"
                      onClick={() => act({ action: "update", id: story.id, status: "approved" })}
                    >
                      Onayla
                    </button>
                  )}
                  {story.status !== "rejected" && (
                    <button
                      type="button"
                      onClick={() => act({ action: "update", id: story.id, status: "rejected" })}
                    >
                      Reddet
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditing({ id: story.id, text: story.text })}
                  >
                    İsimleri düzelt
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
        {!shown.length && <li>Burada yazı yok.</li>}
      </ul>
      <div className="ku-row ku-clear">
        {confirmClear ? (
          <>
            <span>{stories.length} yazı kalıcı silinecek.</span>
            <button
              type="button"
              onClick={async () => {
                await act({ action: "clear", confirm: "SİL" });
                setConfirmClear(false);
              }}
            >
              Evet, hepsini sil
            </button>
            <button type="button" onClick={() => setConfirmClear(false)}>
              Vazgeç
            </button>
          </>
        ) : (
          <button type="button" disabled={!stories.length} onClick={() => setConfirmClear(true)}>
            Etkinlik bitti, hepsini sil
          </button>
        )}
      </div>
    </main>
  );
}
