import { createFileRoute } from "@tanstack/react-router";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { COOKIE_CONSENT_OPEN_EVENT } from "@/lib/cookie-consent";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/cerez-politikasi")({
  head: () =>
    createSeo({
      title: "Çerez Politikası | notwork İzmir",
      description:
        "notwork İzmir web sitesinde kullanılan zorunlu, analitik ve pazarlama çerezleri ile Meta Pixel, OpenAI Measurement Pixel ve tercih yönetimi hakkında bilgi.",
      path: "/cerez-politikasi",
      keywords: ["notwork çerez politikası", "notwork gizlilik"],
    }),
  component: CookiePolicyPage,
});

const cookieTypes = [
  {
    title: "Zorunlu çerezler",
    text: "Siteyi çalıştırmak, çerez tercihinizi hatırlamak, etkinlik girişinizi ve yarım kalan formunuzu korumak, kapattığınız kartı yeniden göstermemek için kullanılır. Bu kayıtlar kapatılamaz.",
  },
  {
    title: "Analitik çerezler",
    text: "Sayfa görüntüleme, tıklama ve yeri, form gönderimi, kaydırma derinliği, sayfada kalma süresi ve cihaz tipi gibi ölçümlerle sitenin nasıl kullanıldığını anlamamıza yardımcı olur. Yalnızca onayınızla çalışır.",
  },
  {
    title: "Pazarlama çerezleri",
    text: "Meta Pixel ve OpenAI Measurement Pixel araçlarıyla etkinlik ve bilet ilgisini ölçmek, reklam performansını anlamak ve daha doğru kampanya optimizasyonu yapmak için kullanılır. Yalnızca onayınızla çalışır. OpenAI Pixel, reklam yönlendirmesini hatırlayan __oppref (30 gün) ve tarayıcı referansı __obref (365 gün) çerezlerini kullanabilir. Tercihinizi geri aldığınızda gelecekteki ölçümler durdurulur. Bilet butonu tıklaması satın alma olarak kaydedilmez.",
  },
  {
    title: "Üçüncü taraf içerikler",
    text: "Etkinlik sayfalarındaki Google Haritalar alanı ve YouTube videoları bu servislerden yüklenir. Instagram, biletimGO ve WhatsApp bağlantıları kendi sitelerini açar. Bu servisler kendi çerezlerini kullanabilir.",
  },
];

const records = [
  ["notwork-cookie-consent-v1", "Çerez seçimini hatırlar", "Tarayıcıdan silinene kadar", "Zorunlu"],
  [
    "Etkinlik girişi ve form taslağı",
    "Kaldığın yerden devam etmeni sağlar",
    "Tarayıcıdan silinene kadar",
    "Zorunlu",
  ],
  [
    "notwork-early-card",
    "Kapattığın bilet kartını tekrar göstermez",
    "Sekme kapanana kadar",
    "Zorunlu",
  ],
  [
    "notwork_analytics_session",
    "Aynı ziyaretteki sayfaları birlikte sayar",
    "Sekme kapanana kadar",
    "Analitik",
  ],
  [
    "notwork-test",
    "Sayfa denemesinde hep aynı sürümü gösterir",
    "Tarayıcıdan silinene kadar",
    "Analitik",
  ],
  ["_fbp, _fbc", "Meta reklam ölçümü", "90 gün", "Pazarlama"],
  ["__oppref", "OpenAI reklam yönlendirmesi", "30 gün", "Pazarlama"],
  ["__obref", "OpenAI tarayıcı referansı", "365 gün", "Pazarlama"],
];

function CookiePolicyPage() {
  const openPreferences = () => {
    window.dispatchEvent(new Event(COOKIE_CONSENT_OPEN_EVENT));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <main>
        <section className="mx-auto max-w-4xl px-5 py-12 sm:py-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary-deep">
            <span className="h-2 w-2 rounded-full bg-primary" />
            cookie ayarları
          </div>
          <h1 className="mt-6 font-display text-4xl font-black leading-tight tracking-[-0.04em] sm:text-6xl">
            Çerez Politikası
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            notwork.me’de çerezleri siteyi çalıştırmak, kullanıcı deneyimini iyileştirmek ve onay
            vermeniz halinde analiz/pazarlama ölçümleri yapmak için kullanıyoruz.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={openPreferences}
              className="rounded-full bg-primary px-5 py-3 text-sm font-black text-primary-foreground transition hover:opacity-90"
            >
              Çerez tercihlerini yönet
            </button>
            <a
              href="mailto:berk@notwork.me?subject=notwork%20%C3%A7erez%20ve%20KVKK%20talebi"
              className="rounded-full border border-border bg-card px-5 py-3 text-sm font-bold text-foreground transition hover:bg-muted"
            >
              KVKK talebi gönder
            </a>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 pb-16">
          <div className="grid gap-4">
            {cookieTypes.map((item) => (
              <article
                key={item.title}
                className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
              >
                <h2 className="text-xl font-black tracking-tight">{item.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-6 overflow-x-auto rounded-3xl border border-border bg-card p-6">
            <h2 className="text-xl font-black tracking-tight">Kullandığımız kayıtlar</h2>
            <table className="mt-3 w-full min-w-[520px] text-left text-sm">
              <thead>
                <tr>
                  {["Ad", "Ne işe yarar", "Süre", "Tür"].map((head) => (
                    <th key={head} className="py-2 pr-4">
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {records.map((row) => (
                  <tr key={row[0]} className="border-t border-border align-top">
                    {row.map((cell) => (
                      <td key={cell} className="py-3 pr-4 leading-relaxed">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6 rounded-3xl border border-primary/20 bg-primary/10 p-6 text-sm leading-relaxed text-foreground/75">
            <h2 className="text-lg font-black text-foreground">Tarayıcı ayarları</h2>
            <p className="mt-2">
              Çerezleri tarayıcı ayarlarınızdan da silebilir veya engelleyebilirsiniz. Bazı
              çerezleri kapatmanız halinde site deneyiminin bir kısmı beklediğiniz gibi
              çalışmayabilir.
            </p>
            <p className="mt-3">
              <strong className="text-foreground">Son güncelleme:</strong> 24 Aralık 2026.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
