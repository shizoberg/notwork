import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { adminRequest, adminSession } from "@/lib/admin-api";
import { csvCell } from "@/lib/csv";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/on-basvuru-admin")({
  head: () => createNoIndexSeo({ title: "Ön başvurular · admin", description: "notwork ön başvuruları", path: "/on-basvuru-admin" }),
  component: Admin,
});

type Row = {
  id: string; name: string; email: string; phone: string; city: string; title: string; company: string;
  stage: string; sector: string; work: string; need: string; link: string; marketing: boolean; createdAt: string;
};
const stageLabel: Record<string, string> = { fikir: "Fikir", mvp: "MVP", "ilk-musteriler": "İlk müşteriler", buyume: "Büyüme", "yatirim-aldi": "Yatırım aldı" };
const cols: [keyof Row, string][] = [["createdAt", "Tarih"], ["name", "Ad"], ["email", "E-posta"], ["phone", "Telefon"], ["city", "Şehir"], ["company", "Girişim"], ["title", "Rol"], ["stage", "Aşama"], ["sector", "Sektör"], ["work", "Ne yapıyor"], ["need", "İhtiyaç"], ["link", "Bağlantı"], ["marketing", "E-posta izni"]];
const show = (r: Row, k: keyof Row) =>
  k === "createdAt" ? new Date(r.createdAt).toLocaleString("tr-TR") : k === "stage" ? stageLabel[r.stage] || r.stage : k === "marketing" ? (r.marketing ? "Evet" : "Hayır") : String(r[k] ?? "");

function Admin() {
  return (
    <AdminGate>
      <Applications />
    </AdminGate>
  );
}

function Applications() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    setError("");
    try {
      const data = await adminRequest<{ rows: Row[] }>("/api/pre-application", { action: "list" }, "Liste alınamadı.");
      setRows(data.rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Liste alınamadı.");
    }
  }
  useEffect(() => {
    void load();
  }, []);

  function csv() {
    const text = [cols.map((c) => csvCell(c[1])).join(","), ...(rows || []).map((r) => cols.map(([k]) => csvCell(show(r, k))).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "notwork-on-basvurular.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const list = (rows || []).filter((r) => !q || JSON.stringify(r).toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")));
  const byStage = (rows || []).reduce<Record<string, number>>((m, r) => ((m[r.stage] = (m[r.stage] || 0) + 1), m), {});

  return (
    <div className="adm adm-single">
      <main className="adm-main">
        <header className="adm-head">
          <div>
            <h1>Ön başvurular</h1>
            <p>{rows ? `${rows.length} başvuru` : error ? "" : "Yükleniyor"}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={csv} disabled={!rows?.length} className="adm-go">
              CSV indir
            </button>
            <button
              type="button"
              className="adm-quiet"
              onClick={() => void adminSession.logout().catch(() => setError("Çıkış yapılamadı. Tekrar dene."))}
            >
              Çıkış yap
            </button>
          </div>
        </header>
        {error && (
          <div role="alert" className="adm-alert">
            <span>{error}</span>
            <button type="button" onClick={() => void load()}>
              Tekrar dene
            </button>
          </div>
        )}
        {rows && (
          <>
            <div className="mt-6 flex flex-wrap items-end gap-3">
              <label className="grow text-sm font-semibold sm:max-w-xs">
                Başvurularda ara
                <input
                  type="search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl bg-white px-4"
                />
              </label>
              {Object.entries(byStage).map(([k, n]) => (
                <span key={k} className="rounded-full bg-muted px-3 py-2 text-sm">
                  {stageLabel[k] || k || "Aşama yok"}: <b>{n}</b>
                </span>
              ))}
            </div>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    {cols.map(([k, l]) => (
                      <th key={k} className="whitespace-nowrap px-4 py-3 font-semibold">
                        {l}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.id} className="border-t border-border align-top">
                      {cols.map(([k]) => (
                        <td
                          key={k}
                          className={`px-4 py-3 ${k === "work" || k === "need" ? "min-w-[260px]" : "whitespace-nowrap"}`}
                        >
                          {k === "link" && /^https?:\/\//.test(r.link) ? (
                            <a href={r.link} target="_blank" rel="noreferrer" className="underline">
                              {r.link}
                            </a>
                          ) : (
                            show(r, k)
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {!list.length && (
                    <tr>
                      <td colSpan={cols.length} className="px-4 py-8 text-center">
                        {rows.length ? "Aramana uyan başvuru yok." : "Henüz başvuru yok."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
