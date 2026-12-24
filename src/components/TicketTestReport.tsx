import { ticketTest, ticketTestReport } from "@/lib/ticket-test";

const percent = (value: number) =>
  `%${(value * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1 })}`;

/** Admin: how the running ticket page test is doing. */
export function TicketTestReport({
  summaries,
}: {
  summaries: Parameters<typeof ticketTestReport>[0];
}) {
  const { a, b, difference, spread, result } = ticketTestReport(summaries);
  const missing = Math.max(0, ticketTest.target - Math.min(a.visitors, b.visitors));
  const points = (value: number) =>
    (value * 100).toLocaleString("tr-TR", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <h2 className="text-xl font-bold">Bilet sayfası testi: tek geliyorsan</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        17 ve 20 Ocak sayfaları, seçili tarih aralığı. Yalnızca çerezleri kabul edenler sayılır.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm tabular-nums">
          <thead>
            <tr>
              {["Sayfa", "Oturum", "Bilete basan", "Oran", "Tek kişilik"].map((head) => (
                <th key={head} className="py-2 pr-4 font-semibold">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { name: "Şu anki", ...a },
              { name: "Tek geliyorsan", ...b },
            ].map((row) => (
              <tr key={row.name} className="border-t border-border">
                <td className="py-3 pr-4 font-semibold">{row.name}</td>
                <td className="pr-4">{row.visitors}</td>
                <td className="pr-4">{row.clicked}</td>
                <td className="pr-4 text-lg font-bold">
                  {row.visitors ? percent(row.rate) : "Yok"}
                </td>
                <td>{row.solo}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 font-semibold" role="status">
        {result === "wait" &&
          `Karar için erken. Her grupta ${ticketTest.target.toLocaleString("tr-TR")} oturum gerekiyor, az olan grupta ${missing.toLocaleString("tr-TR")} eksik.`}
        {result === "b" && "“Tek geliyorsan” daha iyi. Herkese gösterebiliriz."}
        {result === "a" && "Şu anki sayfa daha iyi. Yeni bölümü kaldıralım."}
        {result === "same" && "Belirgin bir fark yok."}
      </p>
      {result !== "wait" && (
        <p className="mt-1 text-sm text-muted-foreground">
          Fark {points(difference)} puan, olası aralık {points(difference - spread)} ile{" "}
          {points(difference + spread)} arası.
        </p>
      )}
    </section>
  );
}
