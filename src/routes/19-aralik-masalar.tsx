import { createFileRoute } from "@tanstack/react-router";
import { FloorPlan } from "@/components/launch-space/FloorPlan";
import "@/launch-space.css";

// Public map of the Five tables at Sosyal Sahne (for the screen and the QR at the entrance).
export const Route = createFileRoute("/19-aralik-masalar")({
  head: () => ({ meta: [{ title: "notwork fast · Masaların konumları" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => (
    <main className="ntw-cloud-stage" style={{ overflow: "auto", height: "auto", minHeight: "100dvh" }}>
      <header><img src="/brand/notwork-logo.png" alt="notwork" /><div>FIVE · MASALARIN KONUMLARI</div></header>
      <h1>Masanı bul</h1>
      <p style={{ textAlign: "center", color: "#9ab9c6" }}>Telefonundaki Five ekranında masa numaran yazıyor. Masa 1 sağ alttaki büyük masa. Bar önü de 6 kişilik bir masa. Kapı sağ ve kapı sol grupları girişten çıkınca dış alanda buluşur.</p>
      <div style={{ maxWidth: 900, width: "100%", margin: "16px auto" }}><FloorPlan /></div>
    </main>
  ),
});
