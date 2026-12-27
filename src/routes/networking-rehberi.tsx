import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { eventStats } from "@/lib/event-stats";
import { networkingPages } from "@/lib/networking-pages";
import { photoSizes } from "@/lib/photo";
import { createSeo } from "@/lib/seo";
import { articleStructuredData } from "@/lib/structured-data";

const path = "/networking-rehberi";
const photo = "/community/20.jpg";
const published = "2026-12-28";
// Change this together with the text; readers and search engines both see it.
const updated = "2026-12-28";
const title = "Networking Etkinliği Nedir? İlk Kez Gidenlere Rehber | notwork";
const description =
  "Networking etkinliği nedir, nasıl geçer, ne konuşulur, tek başına gidilir mi? notwork gecelerinin rakamlarıyla ilk kez gidenler için kısa rehber.";

const fast = eventStats["2026-12-19"];
// Every pair is two people, so each guest met this many others on average.
const metPerGuest = Math.floor((fast.matchPairs * 2) / fast.people);

const steps = [
  [
    "Tek bir hedef koy",
    "“Bir yazılımcıyla tanışacağım” ya da “iki kişiyle uzun konuşacağım” yeter. Herkesle tanışmaya çalışma.",
  ],
  [
    "Kendini bir cümleyle anlat",
    "Unvanını değil, ne yaptığını söyle: “Kafelere menü tasarlıyorum” gibi. Karşındaki oradan soru sorabilir.",
  ],
  [
    "Ne aradığını ve ne verebileceğini bil",
    "notwork gecelerinde Match tam bunu sorar. Başka bir etkinlikte de konuşmayı açan şey budur.",
  ],
  [
    "Erken git",
    "Salon dolmadan sohbete başlamak kolaydır. Yalnız duran birinin yanına git, adını sor.",
  ],
  [
    "Ertesi gün yaz",
    "Ne konuştuğunuzu hatırlatan iki cümle yeter. Tanıştığın kişi seni o ayrıntıyla hatırlar.",
  ],
];

const kinds = [
  [
    "Sahneli gece",
    "Önce konuşmacılar, sonra tanışma",
    "Kalabalığa ısınarak girmek isteyen",
    "notwork sahne",
  ],
  [
    "Hızlı networking",
    "Küçük masalar, turlar hâlinde sohbet",
    "Bir gecede çok kişiyle konuşmak isteyen",
    "notwork fast",
  ],
  ["Konulu gece", "Tek bir konu, uzman yorumu", "Aynı derdi yaşayanları arayan", "notwork kulis"],
  [
    "B2B görüşme günü",
    "Şirketler arası randevulu toplantı",
    "Müşteri veya tedarikçi arayan",
    "notwork yapmıyor",
  ],
];

const day = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" });

export const Route = createFileRoute("/networking-rehberi")({
  head: () =>
    createSeo({
      title,
      description,
      path,
      type: "article",
      image: `https://notwork.me${photo}`,
      imageAlt: "Bahçede sohbet eden notwork katılımcıları",
      keywords: ["networking etkinliği nedir", "networking nasıl yapılır", "networking rehberi"],
      breadcrumb: [["Networking rehberi", path]],
      structuredData: articleStructuredData({
        headline: "Networking etkinliği rehberi",
        description,
        path,
        image: photo,
        published,
        updated,
      }),
    }),
  component: NetworkingGuide,
});

function NetworkingGuide() {
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home ab">
        <section className="ab-top">
          <img
            src={photo}
            {...photoSizes(photo, "100vw")}
            alt="Bahçede sohbet eden notwork katılımcıları"
            fetchPriority="high"
          />
          <div className="ev-in">
            <h1>networking etkinliği rehberi</h1>
            <p>İlk kez gidiyorsan: nasıl geçer, ne konuşulur, sonra ne yaparsın?</p>
          </div>
        </section>

        <article className="gd ev-in">
          <p className="gd-by">
            notwork ekibi yazdı. Son güncelleme:{" "}
            <time dateTime={updated}>{day.format(new Date(updated))}</time>
          </p>

          <h2>Networking etkinliği nedir?</h2>
          <p>
            Networking etkinliği, insanların iş, fikir veya arkadaşlık bağlantısı kurmak için bir
            araya geldiği buluşmadır. Konferanstan farkı, asıl zamanın sahneye değil katılımcıların
            birbiriyle konuşmasına ayrılmasıdır. Amaç kartvizit toplamak değil, sonradan tekrar
            konuşacağın birkaç kişi bulmaktır.
          </p>

          <h2>Networking etkinliği nasıl geçer?</h2>
          <p>
            Çoğu etkinlik karşılama, kısa bir program ve serbest sohbetten oluşur. Bir notwork sahne
            gecesi şöyle ilerler:
          </p>
          <ol>
            <li>Üç konuşmacı, onar dakikada bir başarısızlık hikayesini anlatır.</li>
            <li>Mikrofon salona geçer, isteyen kendi hikayesini anlatır veya soru sorar.</li>
            <li>Telefonundan ne aradığını yazarsın, Match seni küçük bir grupla buluşturur.</li>
            <li>Gece serbest sohbetle biter.</li>
          </ol>

          <h2>Hangi etkinlik türü sana uygun?</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Tür</th>
                <th scope="col">Nasıl geçer?</th>
                <th scope="col">Kime uygun?</th>
                <th scope="col">Örnek</th>
              </tr>
            </thead>
            <tbody>
              {kinds.map(([name, flow, audience, example]) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td data-label="Nasıl geçer?">{flow}</td>
                  <td data-label="Kime uygun?">{audience}</td>
                  <td data-label="Örnek">{example}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>İlk kez gidiyorsan ne yapmalısın?</h2>
          <ol>
            {steps.map(([name, text]) => (
              <li key={name}>
                <strong>{name}.</strong> {text}
              </li>
            ))}
          </ol>

          <h2>Networking etkinliğinde ne konuşulur?</h2>
          <p>
            İş unvanı yerine deneyim sormak sohbeti açar. Cevabı tek kelime olmayan sorular seç:
          </p>
          <ul>
            <li>Seni bu akşam buraya ne getirdi?</li>
            <li>Şu sıralar en çok neye kafa yoruyorsun?</li>
            <li>Denediğin ama olmayan son iş neydi, ondan ne kaldı?</li>
            <li>Kiminle tanışsan işin kolaylaşırdı?</li>
          </ul>

          <h2>Networking etkinliğine tek başına gidilir mi?</h2>
          <p>
            Evet. Tek başına gelince yeni biriyle konuşmak daha kolaydır, çünkü tanıdığın kişilerin
            yanında kalmazsın. Çekiniyorsan seni eşleştiren bir etkinlik seç. notwork gecelerinde
            ilk grubunu Match kurar, kimin yanına gideceğini düşünmen gerekmez.
          </p>

          <h2>Networking gerçekten işe yarıyor mu?</h2>
          <p>
            Araştırma, yeni iş konusunda en yakın çevrenden çok az tanıdığın kişilerin işe
            yaradığını gösteriyor.{" "}
            <a href="https://pubmed.ncbi.nlm.nih.gov/36107999/" target="_blank" rel="noopener">
              Science dergisinde 2022'de yayımlanan çalışma
            </a>
            , LinkedIn'de 20 milyondan fazla kişiyi beş yıl boyunca inceledi. İş değiştirmeye en çok
            katkıyı orta derecede zayıf bağlar yaptı, en az katkıyı en güçlü bağlar.
          </p>
          <p>
            Bir gecede kaç kişiyle tanışılır? 19 Aralık 2026'da İzmir'deki notwork fast gecesinde{" "}
            {fast.people} kayıtlı katılımcı vardı. Match {fast.matchGroups} grup kurdu ve{" "}
            {fast.matchPairs} farklı ikiliyi buluşturdu. Bu, kişi başına ortalama {metPerGuest}{" "}
            farklı kişi demek.
          </p>

          <h2>Networking etkinliklerini nerede bulursun?</h2>
          <p>
            notwork, İzmir ve Ankara'da geceler yapıyor. Münih'te de Türkçe bir gece yaptık. Tarih,
            mekan ve bilet fiyatı şehir sayfalarında:
          </p>
          <nav className="iz-links" aria-label="Şehir sayfaları">
            {networkingPages.map((page) => (
              <Link key={page.path} to={page.path}>
                {page.label} <ArrowUpRight size={20} aria-hidden="true" />
              </Link>
            ))}
          </nav>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
