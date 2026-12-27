import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { FormField, SendButtons } from "@/components/FormField";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { phoneField, sendContactMessage } from "@/lib/contact-message";
import { createSeo } from "@/lib/seo";
import { splitSiteEvents } from "@/lib/site-events";

export const Route = createFileRoute("/sunum-yukle")({
  head: () =>
    createSeo({
      title: "Başarısızlık Hikâyeni Anlat | notwork",
      description:
        "Başarısızlıktan çıkardığın dersi notwork sahnesinde anlatmak için sunumunu ve hikâyeni gönder.",
      path: "/sunum-yukle",
      keywords: ["İzmir konuşmacı başvurusu", "Ankara konuşmacı başvurusu", "başarısızlık hikayesi anlat", "notwork sunum"],
    }),
  component: PresentationUpload,
});

const nightDate = new Intl.DateTimeFormat("tr", { day: "numeric", month: "long", timeZone: "UTC" });
const tracks = [
  { value: "girişim", label: "Girişim", emoji: "🚀" },
  { value: "iş hayatı", label: "İş hayatı", emoji: "💼" },
  { value: "freelance", label: "Freelance", emoji: "💻" },
];
const titles = [
  "Üç ayda kurduğum şirketi nasıl batırdım",
  "Her işe evet dedim, hiçbirini bitiremedim",
  "Yanlış bölümü okudum, doğru işi buldum",
  "Terfi aldım, ertesi gün istifa ettim",
  "Hayalimdeki işten altı haftada kaçtım",
];
const steps = ["Başlık", "Hikaye", "Sen"];

function PresentationUpload() {
  // Only notwork sahne takes speakers for now; its upcoming nights come from the site calendar.
  const nights = [
    ...splitSiteEvents()
      .upcoming.filter((event) => event.title === "notwork sahne")
      .map((event) => `${nightDate.format(new Date(event.dateIso))}, ${event.city}`),
    "Fark etmez",
  ];
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    kind: "Başarısızlık hikayesi",
    event: nights[0],
    track: tracks[0].value,
    title: "",
    story: "",
    slidesUrl: "",
  });
  const [step, setStep] = useState(0);
  const [example, setExample] = useState(0);
  const panel = useRef<HTMLFormElement>(null);
  const moved = useRef(false);
  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };

  // A new step starts at its first field, except on the first load.
  useEffect(() => {
    if (moved.current)
      panel.current?.querySelector<HTMLElement>("input:not([type=radio]), textarea")?.focus();
  }, [step]);

  // The browser checks the fields of the visible step before this runs.
  const onSubmit = (event: React.FormEvent) => {
    if (step < steps.length - 1) {
      event.preventDefault();
      go(step + 1);
      return;
    }
    sendContactMessage(event, `notwork | Sunum talebi | ${form.name}`, [
      "Merhaba, notwork sahnesinde anlatmak istiyorum.\n",
      `İsim: ${form.name}`,
      `Telefon: ${form.phone}`,
      form.email && `E-posta: ${form.email}`,
      `Ne anlatmak istiyor: ${form.kind}`,
      `Etkinlik: notwork sahne, ${form.event}`,
      `Konu: ${form.track}`,
      `Başlık: ${form.title}\n`,
      form.story,
      form.slidesUrl && `\nSunum: ${form.slidesUrl}`,
    ]);
  };

  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home st">
        <section className="st-top">
          <div className="st-stage" data-track={form.track}>
            <img src="/sahne/perde.jpg" alt="" fetchPriority="high" />
            <i aria-hidden="true" />
            <p aria-hidden="true" data-long={form.title.length > 45}>
              {form.title || titles[example]}
            </p>
            {form.name && <small aria-hidden="true">{form.name}</small>}
          </div>

          <form ref={panel} className="st-form" id="basvuru" onSubmit={onSubmit}>
            <h1>mikrofon sende</h1>
            <p>Denedin, olmadı, bir şey öğrendin. Başlığını yaz, perdede gör.</p>
            <ol className="st-steps" aria-label="Adımlar">
              {steps.map((name, index) => (
                <li key={name} aria-current={index === step ? "step" : undefined}>
                  <button type="button" disabled={index >= step} onClick={() => go(index)}>
                    {name}
                  </button>
                </li>
              ))}
            </ol>

            {step === 0 && (
              <div className="st-step" key="title">
                <fieldset className="st-tracks">
                  <legend>Hikayen neyle ilgili?</legend>
                  <div>
                    {tracks.map((track) => (
                      <label key={track.value}>
                        <input
                          type="radio"
                          name="track"
                          value={track.value}
                          checked={form.track === track.value}
                          onChange={set("track")}
                        />
                        <span className="emoji" aria-hidden="true">
                          {track.emoji}
                        </span>
                        {track.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <FormField label="Sunum başlığın">
                  <input
                    required
                    name="title"
                    maxLength={80}
                    autoComplete="off"
                    value={form.title}
                    onChange={set("title")}
                    placeholder={titles[example]}
                  />
                </FormField>
                <button
                  type="button"
                  className="st-dice"
                  onClick={() => {
                    const next = (example + 1) % titles.length;
                    setExample(next);
                    setForm((f) => ({ ...f, title: "" }));
                  }}
                >
                  <span className="emoji" aria-hidden="true">
                    🎲
                  </span>
                  Başka örnek başlık göster
                </button>
              </div>
            )}

            {step === 1 && (
              <div className="st-step" key="story">
                <FormField label="Hikayen ne?">
                  <textarea
                    required
                    name="story"
                    rows={4}
                    value={form.story}
                    onChange={set("story")}
                    placeholder="Ne denedin, ne olmadı, ne öğrendin?"
                  />
                </FormField>
                <Choice
                  legend="Ne anlatmak istiyorsun?"
                  name="kind"
                  options={["Başarısızlık hikayesi", "Başka bir konu"]}
                  value={form.kind}
                  onChange={set("kind")}
                />
                <Choice
                  legend="Hangi gecede?"
                  name="event"
                  options={nights}
                  value={form.event}
                  onChange={set("event")}
                />
              </div>
            )}

            {step === 2 && (
              <div className="st-step" key="you">
                <div className="st-pair">
                  <FormField label="Adın soyadın">
                    <input
                      required
                      name="name"
                      autoComplete="name"
                      placeholder="Ad Soyad"
                      value={form.name}
                      onChange={set("name")}
                    />
                  </FormField>
                  <FormField label="Telefon numaran">
                    <input
                      required
                      name="phone"
                      {...phoneField}
                      value={form.phone}
                      onChange={set("phone")}
                    />
                  </FormField>
                  <FormField label="E-postan (isteğe bağlı)">
                    <input
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="ornek@email.com"
                      value={form.email}
                      onChange={set("email")}
                    />
                  </FormField>
                  <FormField label="Sunum bağlantın (isteğe bağlı)">
                    <input
                      name="slidesUrl"
                      placeholder="Google Slides, Drive, PDF"
                      value={form.slidesUrl}
                      onChange={set("slidesUrl")}
                    />
                  </FormField>
                </div>
                <SendButtons />
              </div>
            )}

            <div className="st-go">
              {step > 0 && (
                <button type="button" onClick={() => go(step - 1)}>
                  <ArrowLeft size={20} aria-hidden="true" /> Geri
                </button>
              )}
              {step < steps.length - 1 && (
                <button type="submit">
                  Devam <ArrowRight size={20} aria-hidden="true" />
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="st-past">
          <h2>onlar anlattı</h2>
          <ul>
            {[24, 8, 14, 21].map((n) => (
              <li key={n}>
                <img src={`/community/${n}.jpg`} alt="" loading="lazy" />
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function Choice(props: {
  legend: string;
  name: string;
  options: string[];
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <fieldset className="sp-choice">
      <legend>{props.legend}</legend>
      {props.options.map((option) => (
        <label key={option}>
          <input
            type="radio"
            name={props.name}
            value={option}
            checked={props.value === option}
            onChange={props.onChange}
          />
          {option}
        </label>
      ))}
    </fieldset>
  );
}
