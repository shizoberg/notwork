import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import QRCode from "react-qr-code";
import { kulisRequest, type KulisStage } from "@/lib/kulis";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/kulis-sahne")({
  head: () =>
    createNoIndexSeo({
      title: "notwork kulis | sahne",
      description: "notwork kulis sahne ekranı",
      path: "/kulis-sahne",
    }),
  component: KulisStageScreen,
});

function KulisStageScreen() {
  const [stage, setStage] = useState<KulisStage>({ open: false, text: null });
  const [address, setAddress] = useState("https://notwork.me/kulis");
  useEffect(() => {
    setAddress(`${window.location.origin}/kulis`);
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const load = async () => {
      try {
        const next = await kulisRequest<KulisStage>({ action: "stage" });
        if (!stopped) setStage(next);
      } catch {
        // Keep what is on the screen while the connection comes back.
      }
      if (!stopped) timer = setTimeout(load, 2500);
    };
    void load();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, []);

  if (stage.text)
    return (
      <main className="ks">
        <p
          key={stage.text}
          className="ks-story"
          data-size={stage.text.length < 160 ? "l" : stage.text.length < 340 ? "m" : "s"}
        >
          {stage.text}
        </p>
      </main>
    );
  return (
    <main className="ks ks-wait">
      <div>
        <h1>{stage.open ? "yaşadığını isimsiz yaz" : "birazdan başlıyoruz"}</h1>
        <p>{address.replace(/^https?:\/\//, "")}</p>
      </div>
      <div className="ks-qr">
        <QRCode value={address} size={420} title="Yazma sayfasının QR kodu" />
      </div>
    </main>
  );
}
