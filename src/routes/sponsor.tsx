import { photoSizes } from "@/lib/photo";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown } from "lucide-react";
import { useState } from "react";
import { FormField, SendButtons } from "@/components/FormField";
import { RevealText } from "@/components/HomeMotion";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { phoneField, sendContactMessage } from "@/lib/contact-message";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/sponsor")({
  head: () =>
    createSeo({
      title: "Etkinlik Sponsorluğu: İzmir ve Ankara | notwork",
      description:
        "notwork’ün İzmir ve Ankara networking etkinliklerinde marka deneyimi, ürün yerleştirme, içerik üretimi ve isim sponsorluğu fırsatlarını keşfet.",
      path: "/sponsor",
      keywords: ["İzmir etkinlik sponsorluğu", "Ankara etkinlik sponsorluğu", "İzmir marka iş birliği", "networking sponsorluğu"],
    }),
  component: SponsorPage,
});

const ways = [
  { photo: 22, title: "gecenin adı", text: "Markan etkinliğin adında yer alır." },
  { photo: 2, title: "ürün deneyimi", text: "Tadım, demo, hediye. Ürününü gecede denerler." },
  { photo: 11, title: "etkinlik alanı", text: "Stand ya da karşılama masası kurarız." },
  { photo: 8, title: "sahne", text: "Markanı sahnede kısa bir anonsla anlatırız." },
  { photo: 18, title: "fotoğraf ve video", text: "Geceden markan için içerik çekeriz." },
];

const professions = [
  { name: "notpharmacy", text: "Eczacılar ve sağlık perakendesi" },
  { name: "notdoctor", text: "Doktorlar ve sağlık girişimleri" },
  { name: "notarchitecture", text: "Mimarlar ve tasarımcılar" },
];

function SponsorPage() {
  const [chosen, setChosen] = useState<string[]>([]);
  const toggle = (title: string) =>
    setChosen((list) =>
      list.includes(title) ? list.filter((item) => item !== title) : [...list, title],
    );
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const data = new FormData(event.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    sendContactMessage(event, `notwork | Sponsorluk | ${value("brand")}`, [
      "Merhaba, notwork sponsorluğu hakkında görüşmek istiyorum.\n",
      `Marka: ${value("brand")}`,
      `İsim: ${value("name")}`,
      `Telefon: ${value("phone")}`,
      value("email") && `E-posta: ${value("email")}`,
      chosen.length > 0 ? `İlgilendiğimiz: ${chosen.join(", ")}` : "",
      value("note") && `\n${value("note")}`,
    ]);
  };

  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home sp so">
        <section className="ab-top so-top">
          <img
            src="/community/26.jpg"
            {...photoSizes("/community/26.jpg", "100vw")}
            alt="notwork gecesinde salonu dolduran katılımcılar"
            fetchPriority="high"
          />
          <div className="ev-in">
            <h1>markanı geceye getir</h1>
            <p>İnsanların gerçekten tanıştığı bir gecede markanı anlat, ürününü denet.</p>
            <a href="#gorusme">
              Sponsor ol <ArrowDown size={20} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section className="so-ways">
          <h2 className="ev-in">
            <RevealText text="nasıl yer alırsın?" effect="rise" />
          </h2>
          <ul>
            {ways.map((way) => (
              <li key={way.title}>
                <img src={`/community/${way.photo}.jpg`} {...photoSizes(`/community/${way.photo}.jpg`, "(min-width: 768px) 33vw, 90vw")} alt="" loading="lazy" />
                <h3>{way.title}</h3>
                <p>{way.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="so-jobs">
          <div className="ev-in">
            <h2>
              <RevealText text="tek meslek, tek gece" effect="rise" />
            </h2>
            <p>Markanı doğrudan bir meslekle buluşturan özel geceler de düzenliyoruz.</p>
            <ul>
              {professions.map((item) => (
                <li key={item.name}>
                  <strong>{item.name}</strong>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="sp-form ev-in" id="gorusme">
          <h2>
            <RevealText text="konuşalım" effect="rise" />
          </h2>
          <form onSubmit={onSubmit}>
            <fieldset className="sp-choice">
              <legend>Neyle ilgileniyorsun?</legend>
              {ways.map((way) => (
                <label key={way.title}>
                  <input
                    type="checkbox"
                    checked={chosen.includes(way.title)}
                    onChange={() => toggle(way.title)}
                  />
                  {way.title[0].toLocaleUpperCase("tr") + way.title.slice(1)}
                </label>
              ))}
            </fieldset>
            <div className="sp-pair">
              <FormField label="Markan">
                <input required name="brand" autoComplete="organization" placeholder="Marka adı" />
              </FormField>
              <FormField label="Adın soyadın">
                <input required name="name" autoComplete="name" placeholder="Ad Soyad" />
              </FormField>
              <FormField label="Telefon numaran">
                <input required name="phone" {...phoneField} />
              </FormField>
              <FormField label="E-postan (isteğe bağlı)">
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="ornek@marka.com"
                />
              </FormField>
            </div>
            <FormField label="Aklındaki fikir (isteğe bağlı)">
              <textarea name="note" rows={3} placeholder="Ne yapmak istersin?" />
            </FormField>
            <SendButtons />
          </form>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
