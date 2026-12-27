import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { COOKIE_CONSENT_OPEN_EVENT } from "@/lib/privacy-choice";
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
  [
    "Zorunlu çerezler",
    "Siteyi çalıştırmak, çerez tercihinizi hatırlamak, etkinlik girişinizi ve yarım kalan formunuzu korumak, kapattığınız kartı yeniden göstermemek için kullanılır. Bu kayıtlar kapatılamaz.",
  ],
  [
    "Analitik çerezler",
    "Sayfa görüntüleme, tıklama ve yeri, form gönderimi, kaydırma derinliği, sayfada kalma süresi ve cihaz tipi gibi ölçümlerle sitenin nasıl kullanıldığını anlamamıza yardımcı olur. Yalnızca onayınızla çalışır.",
  ],
  [
    "Pazarlama çerezleri",
    "Meta Pixel ve OpenAI Measurement Pixel araçlarıyla etkinlik ve bilet ilgisini ölçmek, reklam performansını anlamak ve daha doğru kampanya optimizasyonu yapmak için kullanılır. Yalnızca onayınızla çalışır. OpenAI Pixel, reklam yönlendirmesini hatırlayan __oppref (30 gün) ve tarayıcı referansı __obref (365 gün) çerezlerini kullanabilir. Tercihinizi geri aldığınızda gelecekteki ölçümler durdurulur. Bilet butonu tıklaması satın alma olarak kaydedilmez.",
  ],
  [
    "Üçüncü taraf içerikler",
    "Etkinlik sayfalarındaki Google Haritalar alanı ve YouTube videoları bu servislerden yüklenir. Instagram, biletimGO ve WhatsApp bağlantıları kendi sitelerini açar. Bu servisler kendi çerezlerini kullanabilir.",
  ],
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
  return (
    <LegalPage
      page="/cerez-politikasi"
      title="çerez politikası"
      lead="Çerezleri siteyi çalıştırmak ve izin verirsen kullanımı ölçmek için kullanırız."
      updated="24 Aralık 2026"
      short={[
        "“Sadece zorunlu” dersen analiz ve reklam araçlarımız çalışmaz.",
        "Seçimini istediğin zaman değiştirebilirsin.",
        "Kulis yazma sayfasında analiz veya reklam aracı yok.",
      ]}
      sections={[
        ...cookieTypes.map(([title, text]) => ({ title, content: <p>{text}</p> })),
        {
          title: "Kullandığımız kayıtlar",
          content: (
            <div className="lg-table" tabIndex={0} role="region" aria-label="Çerez listesi">
              <table>
                <thead>
                  <tr>
                    {["Ad", "Ne işe yarar", "Süre", "Tür"].map((name) => (
                      <th key={name}>{name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {records.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell) => (
                        <td key={cell}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ),
        },
        {
          title: "Tarayıcı ayarları",
          content: (
            <p>
              Çerezleri tarayıcı ayarlarınızdan da silebilir veya engelleyebilirsiniz. Bazı
              çerezleri kapatmanız halinde site deneyiminin bir kısmı beklediğiniz gibi
              çalışmayabilir.
            </p>
          ),
        },
      ]}
    >
      <button
        type="button"
        onClick={() => window.dispatchEvent(new Event(COOKIE_CONSENT_OPEN_EVENT))}
      >
        Çerez seçimimi değiştir
      </button>
      <a href="mailto:berk@notwork.me?subject=notwork%20%C3%A7erez%20ve%20KVKK%20talebi">
        KVKK talebi gönder
      </a>
    </LegalPage>
  );
}
