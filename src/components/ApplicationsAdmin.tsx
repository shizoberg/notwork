import { useEffect, useRef, useState } from "react";
import { adminRequest } from "@/lib/admin-api";
import { csvCell } from "@/lib/csv";

type Row = Record<string, unknown> & { id: string; createdAt: string };
type Source = {
  label: string;
  file: string;
  url: string;
  columns: Array<[string, string]>;
};

const stageLabel: Record<string, string> = {
  fikir: "Fikir",
  mvp: "MVP",
  "ilk-musteriler": "İlk müşteriler",
  buyume: "Büyüme",
  "yatirim-aldi": "Yatırım aldı",
};
const longText = ["work", "need", "story", "projectSummary"];

const sources = {
  founders: {
    label: "Girişimciler",
    file: "notwork-on-basvurular",
    url: "/api/pre-application",
    columns: [
      ["createdAt", "Tarih"],
      ["name", "Ad"],
      ["email", "E-posta"],
      ["phone", "Telefon"],
      ["city", "Şehir"],
      ["company", "Girişim"],
      ["title", "Rol"],
      ["stage", "Aşama"],
      ["sector", "Sektör"],
      ["work", "Ne yapıyor"],
      ["need", "İhtiyaç"],
      ["link", "Bağlantı"],
      ["marketing", "E-posta izni"],
    ],
  },
  stage: {
    label: "Sahneye çıkanlar",
    file: "notwork-sahne-basvurulari",
    url: "/api/stage-application",
    columns: [
      ["createdAt", "Tarih"],
      ["name", "Ad"],
      ["email", "E-posta"],
      ["phone", "Telefon"],
      ["title", "Rol"],
      ["story", "Hikâye"],
      ["link", "Bağlantı"],
    ],
  },
  startup: {
    label: "Network Startup",
    file: "notwork-startup-basvurulari",
    url: "/api/startup-applications?action=list",
    columns: [
      ["createdAt", "Tarih"],
      ["name", "Ad"],
      ["email", "E-posta"],
      ["phone", "Telefon"],
      ["projectName", "Proje"],
      ["stage", "Aşama"],
      ["projectSummary", "Özet"],
      ["need", "İhtiyaç"],
    ],
  },
} satisfies Record<string, Source>;
type SourceId = keyof typeof sources;

function show(row: Row, key: string) {
  const value = row[key];
  if (key === "createdAt") return new Date(row.createdAt).toLocaleString("tr-TR");
  if (key === "marketing") return value ? "Evet" : "Hayır";
  if (key === "stage") return stageLabel[String(value)] || String(value ?? "");
  return String(value ?? "");
}

/** Every form on the site that asks for an application, in one searchable list. */
export function ApplicationsAdmin() {
  const [selected, setSelected] = useState<SourceId>("founders");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const latest = useRef(0);
  const source: Source = sources[selected];

  async function load(id: SourceId) {
    const request = ++latest.current;
    setError("");
    try {
      const data = await adminRequest<{ rows?: Row[]; applications?: Row[] }>(
        sources[id].url,
        { action: "list" },
        "Liste alınamadı.",
      );
      if (request !== latest.current) return;
      setRows(
        (data.rows || data.applications || []).sort((a, b) =>
          b.createdAt.localeCompare(a.createdAt),
        ),
      );
    } catch (caught) {
      if (request === latest.current)
        setError(caught instanceof Error ? caught.message : "Liste alınamadı.");
    }
  }
  useEffect(() => {
    setRows(null);
    setQuery("");
    void load(selected);
  }, [selected]);

  function csv() {
    const lines = [
      source.columns.map(([, label]) => csvCell(label)),
      ...(rows || []).map((row) => source.columns.map(([key]) => csvCell(show(row, key)))),
    ];
    const url = URL.createObjectURL(
      new Blob(["\ufeff" + lines.map((line) => line.join(",")).join("\n")], {
        type: "text/csv;charset=utf-8",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${source.file}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  const needle = query.trim().toLocaleLowerCase("tr-TR");
  const list = (rows || []).filter((row) =>
    source.columns.some(([key]) => show(row, key).toLocaleLowerCase("tr-TR").includes(needle)),
  );
  const byStage = source.columns.some(([key]) => key === "stage")
    ? Object.entries(
        (rows || []).reduce<Record<string, number>>((counts, row) => {
          const stage = show(row, "stage") || "Aşama yok";
          counts[stage] = (counts[stage] || 0) + 1;
          return counts;
        }, {}),
      )
    : [];

  return (
    <>
      <nav aria-label="Başvuru türleri" className="adm-subnav">
        {(Object.keys(sources) as SourceId[]).map((id) => (
          <button
            key={id}
            type="button"
            aria-current={selected === id ? "page" : undefined}
            onClick={() => setSelected(id)}
          >
            {sources[id].label}
          </button>
        ))}
      </nav>
      {error && (
        <div role="alert" className="adm-alert">
          <span>{error}</span>
          <button type="button" onClick={() => void load(selected)}>
            Tekrar dene
          </button>
        </div>
      )}
      {!rows && !error && (
        <p role="status" className="adm-loading">
          Başvurular yükleniyor
        </p>
      )}
      {rows && (
        <>
          <div className="mt-6 flex flex-wrap items-end gap-3">
            <label className="grow text-sm font-semibold sm:max-w-xs">
              Başvurularda ara
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="mt-1.5 block w-full rounded-xl bg-white px-4"
              />
            </label>
            <button type="button" onClick={csv} disabled={!rows.length} className="adm-go">
              CSV indir
            </button>
            <span className="rounded-full bg-muted px-3 py-2 text-sm">
              Toplam: <b>{rows.length}</b>
            </span>
            {byStage.map(([stage, count]) => (
              <span key={stage} className="rounded-full bg-muted px-3 py-2 text-sm">
                {stage}: <b>{count}</b>
              </span>
            ))}
          </div>
          <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  {source.columns.map(([key, label]) => (
                    <th key={key} className="whitespace-nowrap px-4 py-3 font-semibold">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((row) => (
                  <tr key={row.id} className="border-t border-border align-top">
                    {source.columns.map(([key]) => (
                      <td
                        key={key}
                        className={`px-4 py-3 ${longText.includes(key) ? "min-w-[260px]" : "whitespace-nowrap"}`}
                      >
                        {key === "link" && /^https?:\/\//.test(show(row, key)) ? (
                          <a
                            href={show(row, key)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline"
                          >
                            {show(row, key)}
                          </a>
                        ) : (
                          show(row, key)
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {!list.length && (
                  <tr>
                    <td colSpan={source.columns.length} className="px-4 py-8 text-center">
                      {rows.length ? "Aramana uyan başvuru yok." : "Henüz başvuru yok."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
