import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { addEventReview } from "@/lib/event-reviews";
import { createSeo } from "@/lib/seo";

// Keep in step with allowedEvents in netlify/functions/event-reviews.mts. Newest first.
const events = [
  { id: "19-aralik-2026", title: "19 Aralık notwork fast", location: "Sosyal Sahne, İzmir" },
  { id: "19-aralik-ankara-2026", title: "19 Aralık notwork", location: "Ankara" },
  { id: "14-aralik-2026", title: "14 Aralık notwork sahne", location: "Atılım Üniversitesi, Ankara" },
  { id: "12-aralik-2026-de", title: "12 Aralık notwork sahne", location: "Kulturhaus, Münih" },
  { id: "22-kasim-2026", title: "22 Kasım notwork sahne", location: "Rene Lokal" },
  { id: "9-ekim-2026", title: "11 Ekim notwork sahne", location: "Rene Lokal" },
  { id: "17-eylul-2026", title: "17 Eylül notwork fast", location: "Köşk Alsancak" },
  { id: "21-agustos-2026", title: "21 Ağustos notwork", location: "House of Rene Lokal" },
  { id: "14-temmuz-2026", title: "14 Temmuz notwork İzmir", location: "Mahal Bomonti İzmir" },
  { id: "22-mayis", title: "22 Mayıs notwork", location: "İstinyeArt İzmir" },
  { id: "10-nisan", title: "10 Nisan notwork", location: "İstinyeArt İzmir" },
  { id: "8-mart", title: "13 Mart notwork", location: "İstinyeArt İzmir" },
  { id: "10-subat", title: "10 Şubat notwork", location: "İstinyeArt İzmir" },
  { id: "16-ocak", title: "16 Ocak notwork", location: "İstinyeArt İzmir" },
  { id: "8-aralik", title: "4 Aralık notwork", location: "İstinyeArt İzmir" },
];

export const Route = createFileRoute("/etkinlik-degerlendirme")({
  head: () =>
    createSeo({
      title: "notwork Etkinliğini Değerlendir",
      description:
        "İzmir, Ankara veya Münih’te katıldığın notwork etkinliğini seç; fotoğrafını ekle, yorumunu yaz ve deneyimini 5 yıldız üzerinden puanla.",
      path: "/etkinlik-degerlendirme",
      keywords: ["notwork yorum", "İzmir etkinlik yorumu", "network etkinliği değerlendirme"],
    }),
  component: EventReviewPage,
});

async function imageToDataUrl(file: File) {
  const bitmap = await createImageBitmap(file);
  const maxSize = 980;
  const ratio = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * ratio);
  canvas.height = Math.round(bitmap.height * ratio);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Fotoğraf işlenemedi");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.72);
}

function EventReviewPage() {
  const [eventId, setEventId] = useState(events[0].id);
  // Read after mount: the server does not know the query, so both must first render the same event.
  useEffect(() => {
    const requestedEvent = new URLSearchParams(window.location.search).get("event");
    const match = events.find((event) => event.id === requestedEvent);
    if (match) setEventId(match.id);
  }, []);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [privateNote, setPrivateNote] = useState("");
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const selectedEvent = events.find((event) => event.id === eventId) || events[0];

  const onPhotoChange = async (file?: File) => {
    setError("");
    if (!file) {
      setPhotoDataUrl("");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Lütfen fotoğraf formatında bir dosya seç.");
      return;
    }
    if (file.size > 8_000_000) {
      setError("Fotoğraf çok büyük. 8 MB altında bir görsel seçebilir misin?");
      return;
    }
    try {
      setPhotoDataUrl(await imageToDataUrl(file));
    } catch {
      setError("Fotoğraf işlenemedi. Farklı bir görsel deneyebilirsin.");
    }
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setNotice("");
    const cleanComment = comment.trim().replace(/\s+/g, " ");
    if (!rating) {
      setError("Yıldızlara dokunarak puanını seç.");
      return;
    }
    if (!cleanComment) {
      setError("Yorumunu yazmadan değerlendirme gönderemeyiz.");
      return;
    }
    if (!consent) {
      setError("Yorum ve görsel yayınlama açık rızasını vermelisin.");
      return;
    }
    setSubmitting(true);
    try {
      await addEventReview({
        eventId,
        eventTitle: selectedEvent.title,
        name: name.trim(),
        rating,
        comment: cleanComment,
        photoDataUrl: photoDataUrl || undefined,
        privateNote: privateNote.trim() || undefined,
        consent,
      });
      setNotice(
        "Değerlendirmen alındı. Yorumun etkinlik sayfasında görünecek, özel notun sadece ekibe iletildi.",
      );
      setName("");
      setRating(0);
      setComment("");
      setPrivateNote("");
      setPhotoDataUrl("");
      setConsent(false);
    } catch {
      setError("Değerlendirme gönderilemedi. Bir kez daha deneyebilir misin?");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav variant="event" />
      <main>
        <section className="mx-auto max-w-5xl px-5 pb-10 pt-12 text-center sm:pt-16">
          <Link
            to="/linkler"
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-4 py-2 text-xs font-black uppercase tracking-[0.14em] text-primary-deep shadow-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            Linklere geri dön
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-deep">
            <span className="h-2 w-2 rounded-full bg-primary blink" />
            düşüncelerini bizle paylaş
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl font-display text-5xl font-black leading-[0.9] tracking-[-0.05em] sm:text-7xl">
            Etkinlik{" "}
            <br />
            <span className="text-primary-deep">değerlendirme</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-foreground/65">
            Katıldığın etkinliği seç, fotoğrafını ve yorumunu ekle. Paylaşılabilir yorumlar geçmiş
            etkinlik kartlarında ve etkinlik sayfasında görünebilir.
          </p>
        </section>

        <section className="mx-auto max-w-3xl px-5 pb-20">
          <form
            onSubmit={onSubmit}
            className="grid grid-cols-1 gap-4 rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)] sm:p-7"
          >
            <label className="grid grid-cols-1 gap-1.5">
              <span className="text-xs font-semibold text-foreground/60">Etkinlik*</span>
              <select
                value={eventId}
                onChange={(event) => setEventId(event.target.value)}
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                required
              >
                {events.map((event) => (
                  <option key={event.id} value={event.id}>
                    {event.title} · {event.location}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid grid-cols-1 gap-1.5">
              <span className="text-xs font-semibold text-foreground/60">Adın</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="İsmini yazmak istemezsen boş bırakabilirsin"
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </label>

            <div className="grid gap-2">
              <span id="puan" className="text-xs font-semibold text-foreground/60">
                Puanın*
              </span>
              <div className="flex gap-1" role="group" aria-labelledby="puan">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className={`text-4xl transition ${
                      star <= rating ? "text-primary-deep" : "text-border"
                    }`}
                    aria-label={`${star} yıldız ver`}
                    aria-pressed={star === rating}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>

            <label className="grid grid-cols-1 gap-1.5">
              <span className="text-xs font-semibold text-foreground/60">Yorumun*</span>
              <textarea
                value={comment}
                onChange={(event) => setComment(event.target.value.slice(0, 700))}
                rows={5}
                placeholder="Etkinlikte ne hissettin, ne iyi çalıştı, ne aklında kaldı?"
                className="resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                required
              />
              <span className="text-right text-[11px] text-foreground/40">
                {comment.length}/700
              </span>
            </label>

            <label className="grid grid-cols-1 gap-1.5">
              <span className="text-xs font-semibold text-foreground/60">Fotoğraf</span>
              <input
                type="file"
                accept="image/*"
                onChange={(event) => onPhotoChange(event.target.files?.[0])}
                className="rounded-xl border border-border bg-background px-4 py-3 text-sm"
              />
            </label>
            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="Seçilen değerlendirme fotoğrafı"
                className="max-h-72 rounded-2xl border border-border object-cover"
              />
            )}

            <label className="grid grid-cols-1 gap-1.5">
              <span className="text-xs font-semibold text-foreground/60">Ekibe özel notum</span>
              <textarea
                value={privateNote}
                onChange={(event) => setPrivateNote(event.target.value.slice(0, 1000))}
                rows={4}
                placeholder="Bu alan sadece notwork ekibine gider; sayfada görünmez."
                className="resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </label>

            <p className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs leading-relaxed text-foreground/60">
              Verilerinin nasıl işlendiğini{" "}
              <Link to="/kvkk" className="font-semibold text-primary-deep underline">
                KVKK Aydınlatma Metni
              </Link>
              ’nden inceleyebilirsin.
            </p>

            <label className="flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm leading-relaxed text-foreground/70">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => setConsent(event.target.checked)}
                required
                className="mt-1 h-4 w-4 shrink-0 accent-primary"
              />
              <span>
                Paylaşılabilir yorumumun, puanımın ve yüklediğim fotoğrafın notwork geçmiş etkinlik
                alanlarında yayınlanmasını; ekibe özel notumun sadece notwork ekibi tarafından
                görülmesini kabul ediyor ve bu yayınlama işlemlerine açık rıza veriyorum.{" "}
                <Link to="/acik-riza" className="font-semibold text-primary-deep underline">
                  Açık Rıza Metni
                </Link>
              </span>
            </label>

            {notice && (
              <p className="rounded-xl bg-primary/10 px-4 py-3 text-sm font-semibold text-primary-deep">
                {notice}
              </p>
            )}
            {error && <p className="text-sm font-semibold text-destructive">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-primary px-6 py-3.5 font-black text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
            >
              {submitting ? "gönderiliyor…" : "değerlendirmemi gönder"}
            </button>
          </form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
