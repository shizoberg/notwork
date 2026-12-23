import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Heart,
  Mountain,
} from "lucide-react";
import { useState } from "react";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { createSeo } from "@/lib/seo";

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
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    track: "ilişki",
    title: "",
    story: "",
    slidesUrl: "",
  });
  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = `notwork | Sunum talebi | ${form.name}`;
    const body = `Merhaba,

notwork etkinliğinde sunum yapmak için bilgilerimi iletiyorum.

İsim: ${form.name}
Telefon: ${form.phone}
E-posta: ${form.email || "(belirtilmedi)"}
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
