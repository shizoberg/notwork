import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, Heart, Mountain } from "lucide-react";
import { useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { createSeo } from "@/lib/seo";
import { splitSiteEvents } from "@/lib/site-events";

export const Route = createFileRoute("/sunum-yukle")({
  head: () =>
    createSeo({
      title: "Başarısızlık Hikâyeni Anlat | notwork İzmir",
      description:
        "Başarısızlıktan çıkardığın dersi notwork İzmir network club sahnesinde anlatmak için sunumunu ve hikâyeni gönder.",
      path: "/sunum-yukle",
      keywords: ["İzmir konuşmacı başvurusu", "başarısızlık hikayesi anlat", "notwork sunum"],
    }),
  component: PresentationUpload,
});

const WHATSAPP_NUMBER = "905457210929";
const CONTACT_EMAIL = "berk@carewithki.com";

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
    track: "ilişki",
    title: "",
    story: "",
    slidesUrl: "",
  });
  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `notwork | Sunum talebi | ${form.name}`;
    const body = `Merhaba,

notwork etkinliğinde sunum yapmak için bilgilerimi iletiyorum.

İsim: ${form.name}
Telefon: ${form.phone}
E-posta: ${form.email || "(belirtilmedi)"}
Ne anlatmak istiyor: ${form.kind}
Etkinlik: notwork sahne, ${form.event}
Konu kolu: ${form.track}
Sunum başlığı: ${form.title}

Hikâye:
${form.story}

Sunum linki: ${form.slidesUrl || "(henüz yok)"}

İyi çalışmalar.`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Merhaba, sunum göndermek istiyorum.")}`;

  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home sp">
        <section className="ab-top sp-top">
          <img
            src="/community/22.jpg"
            alt="Sahnede tek başına duran mikrofon ve notwork afişi"
            fetchPriority="high"
          />
          <div className="ev-in">
            <h1>mikrofon sende</h1>
            <p>Denedin, olmadı, bir şey öğrendin. Gel, sahnede anlat.</p>
            <a href="#basvuru">
              Hikayeni gönder <ArrowDown size={20} aria-hidden="true" />
            </a>
          </div>
        </section>

        <ul className="sp-stage" aria-label="Sahnede anlatanlar">
          {[24, 8, 14, 21].map((n) => (
            <li key={n}>
              <img src={`/community/${n}.jpg`} alt="" loading="lazy" />
            </li>
          ))}
        </ul>

        <section className="sp-form ev-in" id="basvuru">
          <h2>
            <RevealText text="hikayen ne?" effect="rise" />
          </h2>
          <form onSubmit={onSubmit}>
            <Choice
              legend="Ne anlatmak istiyorsun?"
              name="kind"
              options={["Başarısızlık hikayesi", "Başka bir konu"]}
              value={form.kind}
              onChange={set("kind")}
            />
            <Choice
              legend="Hangi notwork sahne gecesinde?"
              name="event"
              options={nights}
              value={form.event}
              onChange={set("event")}
            />
            <fieldset className="sp-tracks">
              <legend>Konu</legend>
              {tracks.map((track) => (
                <label key={track.value}>
                  <input
                    type="radio"
                    name="track"
                    value={track.value}
                    checked={form.track === track.value}
                    onChange={set("track")}
                  />
                  <track.icon aria-hidden="true" />
                  {track.label}
                </label>
              ))}
            </fieldset>
            <Field label="Sunum başlığı">
              <input
                required
                name="title"
                value={form.title}
                onChange={set("title")}
                placeholder="Üç ayda kurduğum şirketi nasıl batırdım"
              />
            </Field>
            <Field label="Kısaca hikayen">
              <textarea
                required
                name="story"
                rows={5}
                value={form.story}
                onChange={set("story")}
                placeholder="Ne denedin, ne olmadı, ne öğrendin?"
              />
            </Field>
            <div className="sp-pair">
              <Field label="Adın soyadın">
                <input
                  required
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={set("name")}
                />
              </Field>
              <Field label="Telefonun">
                <input
                  required
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={set("phone")}
                />
              </Field>
              <Field label="E-postan (isteğe bağlı)">
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={set("email")}
                />
              </Field>
              <Field label="Sunum bağlantısı (isteğe bağlı)">
                <input name="slidesUrl" value={form.slidesUrl} onChange={set("slidesUrl")} />
              </Field>
            </div>
            <div className="sp-send">
              <button type="submit">
                E-posta ile gönder <ArrowUpRight size={20} aria-hidden="true" />
              </button>
              <a href={whatsappUrl} target="_blank" rel="noreferrer">
                WhatsApp'tan yaz
              </a>
            </div>
            <p>Düğme, cevaplarını hazır bir e-posta olarak açar. Göndermek için onu yolla.</p>
          </form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

const nightDate = new Intl.DateTimeFormat("tr", { day: "numeric", month: "long", timeZone: "UTC" });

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

const tracks = [
  { value: "ilişki", label: "İlişki", icon: Heart },
  { value: "kariyer", label: "Kariyer", icon: BriefcaseBusiness },
  { value: "macera", label: "Macera", icon: Mountain },
];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="sp-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
