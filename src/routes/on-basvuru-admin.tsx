import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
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
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  async function load(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/pre-application", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "list", password: new FormData(e.currentTarget).get("password") }) });
    if (!res.ok) return setError(res.status === 401 ? "Şifre hatalı" : "Liste alınamadı");
    const data = (await res.json()) as { rows: Row[] };
    setRows(data.rows.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }

  function csv() {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const text = [cols.map((c) => esc(c[1])).join(","), ...(rows || []).map((r) => cols.map(([k]) => esc(show(r, k))).join(","))].join("\n");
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
    <main className="min-h-[100svh] bg-[#eef7f8] px-4 pb-36 pt-6 text-foreground">
      <div className="mx-auto max-w-6xl">
        <h1 className="font-display text-3xl font-black tracking-[-.04em]">Ön başvurular</h1>
        {!rows ? (
          <form onSubmit={load} className="mt-6 flex max-w-sm gap-2">
            <input name="password" type="password" required placeholder="Admin şifresi" className="flex-1 rounded-full border border-foreground/10 bg-white px-4 py-3 text-sm" />
            <button className="rounded-full bg-foreground px-5 text-sm font-bold text-white">Aç</button>
            {error && <p role="alert" className="self-center text-sm text-red-700">{error}</p>}
          </form>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-white px-4 py-2 font-bold">{rows.length} başvuru</span>
              {Object.entries(byStage).map(([k, n]) => (
                <span key={k} className="rounded-full bg-white/70 px-3 py-2">{stageLabel[k] || k}: {n}</span>
              ))}
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ara…" className="ml-auto rounded-full border border-foreground/10 bg-white px-4 py-2" />
              <button onClick={csv} className="rounded-full bg-foreground px-4 py-2 font-bold text-white">CSV indir</button>
            </div>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-foreground/10 bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-foreground/5">
                  <tr>{cols.map(([k, l]) => <th key={k} className="whitespace-nowrap px-3 py-2 font-bold">{l}</th>)}</tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.id} className="border-t border-foreground/5 align-top">
                      {cols.map(([k]) => (
                        <td key={k} className={`px-3 py-2 ${k === "work" || k === "need" ? "min-w-[260px]" : "whitespace-nowrap"}`}>
                          {k === "link" && /^https?:\/\//.test(r.link) ? <a href={r.link} target="_blank" rel="noreferrer" className="underline">{r.link}</a> : show(r, k)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {!list.length && <tr><td colSpan={cols.length} className="px-3 py-6 text-center text-foreground/50">Henüz başvuru yok.</td></tr>}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
