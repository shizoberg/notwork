import { Download, Link2, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { downloadPicture, shareLink, sharePicture } from "@/lib/share-card";

/** Send the link, open WhatsApp with it, or save the picture in story size. */
export function ShareBar({
  kind,
  code,
  text,
  label,
}: {
  kind: "kart" | "wrapped";
  code: string;
  text: string;
  label: string;
}) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const url = () => `${window.location.origin}/${kind}/${code}`;
  // The picture is drawn once here, so the first friend who gets the link sees its preview at once.
  useEffect(() => {
    new Image().src = sharePicture(kind, code);
    setStatus("");
  }, [kind, code]);

  const send = async () => {
    const result = await shareLink(url(), text);
    if (result === "copied") setStatus("Link kopyalandı. Arkadaşına yapıştır.");
    if (result === "failed") setStatus("Link kopyalanamadı. WhatsApp düğmesini dene.");
  };
  const save = async () => {
    setBusy(true);
    setStatus("");
    try {
      await downloadPicture(sharePicture(kind, code, true), `notwork-${kind}.png`);
      setStatus("Görsel indi. Hikayene ekle.");
    } catch {
      setStatus("Görsel hazırlanamadı. Bir daha dene.");
    }
    setBusy(false);
  };
  return (
    <div className="sh">
      <button
        type="button"
        className="sh-main"
        data-analytics-label={`${kind}: linki gönder`}
        onClick={send}
      >
        <Link2 size={20} aria-hidden="true" /> {label}
      </button>
      <button
        type="button"
        data-analytics-label={`${kind}: WhatsApp`}
        onClick={() =>
          window.open(
            `https://wa.me/?text=${encodeURIComponent(`${text} ${url()}`)}`,
            "_blank",
            "noopener",
          )
        }
      >
        <Send size={18} aria-hidden="true" /> WhatsApp
      </button>
      <button
        type="button"
        data-analytics-label={`${kind}: hikaye görseli`}
        disabled={busy}
        onClick={save}
      >
        <Download size={18} aria-hidden="true" /> Hikaye görseli
      </button>
      <p role="status">{status}</p>
    </div>
  );
}
