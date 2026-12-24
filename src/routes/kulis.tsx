import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { kulisLimits, kulisRequest, type KulisStage } from "@/lib/kulis";
import { createNoIndexSeo } from "@/lib/seo";

export const Route = createFileRoute("/kulis")({
  head: () =>
    createNoIndexSeo({
      title: "notwork kulis | yaşadığını yaz",
      description: "İşte yaşadığın mobbingi isimsiz yaz.",
      path: "/kulis",
    }),
  component: KulisWrite,
});

function KulisWrite() {
  const [open, setOpen] = useState<boolean>();
  const [text, setText] = useState("");
  const [sentId, setSentId] = useState("");
  const [withdrawn, setWithdrawn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) return;
    // Someone waiting at the door sees the form as soon as the team opens it.
    const check = () =>
      kulisRequest<KulisStage>({ action: "stage" })
        .then((stage) => {
          setOpen(stage.open);
          setError("");
        })
        .catch(() => setError("Bağlantı kurulamadı, tekrar deniyoruz."));
    void check();
    const timer = setInterval(check, 8000);
    return () => clearInterval(timer);
  }, [open]);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Şu an olmadı, tekrar dene.");
    } finally {
      setBusy(false);
    }
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void run(async () => {
      const { id } = await kulisRequest<{ id: string }>({ action: "submit", text });
      setSentId(id);
      setText("");
    });
  };

  return (
    <main className="ku">
      <img className="ku-logo" src="/brand/notwork-logo.png" alt="notwork" />
      {open === undefined ? (
        <p role="status">{error || "Yükleniyor"}</p>
      ) : !open ? (
        <>
          <h1>birazdan başlıyoruz</h1>
          <p>Yazma alanı etkinlikte açılacak. Bu sayfada kalabilirsin.</p>
        </>
      ) : withdrawn ? (
        <>
          <h1>yazın silindi</h1>
          <p>İstersen yeniden yazabilirsin.</p>
          <button type="button" className="ku-go" onClick={() => setWithdrawn(false)}>
            Yeniden yaz
          </button>
        </>
      ) : sentId ? (
        <>
          <h1>yazını aldık</h1>
          <p>
            Önce ekibimiz okuyacak. Onaylanırsa sahnede isimsiz görünecek. Fikrin değişirse bu
            sayfayı kapatmadan geri çekebilirsin.
          </p>
          <button type="button" className="ku-go" onClick={() => setSentId("")}>
            Bir tane daha yaz
          </button>
          <button
            type="button"
            className="ku-quiet"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await kulisRequest({ action: "withdraw", id: sentId });
                setSentId("");
                setWithdrawn(true);
              })
            }
          >
            Yazımı geri çek
          </button>
          <p className="ku-small">
            Mobbing için destek almak istersen <a href="tel:170">ALO 170</a>’i arayabilirsin.
          </p>
        </>
      ) : (
        <form onSubmit={submit} aria-label="Kulis yazısı">
          <h1>
            <label htmlFor="ku-text">yaşadığını yaz</label>
          </h1>
          <p>İşte seni zorlayan ne oldu? Adını sormuyoruz.</p>
          <textarea
            id="ku-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={kulisLimits.max}
            rows={8}
            required
            aria-describedby="ku-rules"
            placeholder="Örnek: Toplantılarda sözüm sürekli kesiliyordu..."
          />
          <div className="ku-count">
            {text.length} / {kulisLimits.max}
          </div>
          <p id="ku-rules" className="ku-rule">
            Kişi, şirket veya seni tanıtacak bir bilgi yazma. Ekip okur, onaylanan yazılar sahnede
            görünür.
          </p>
          {error && (
            <p role="alert" className="ku-error">
              {error}
            </p>
          )}
          <button className="ku-go" disabled={busy || text.trim().length < kulisLimits.min}>
            {busy ? "Gönderiliyor" : "İsimsiz gönder"}
          </button>
          <p className="ku-small">
            <Link to="/kvkk" hash="kulis" target="_blank">
              Yazın nasıl kullanılıyor?
            </Link>
          </p>
        </form>
      )}
      {sentId && error && (
        <p role="alert" className="ku-error">
          {error}
        </p>
      )}
    </main>
  );
}
