import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/acik-riza")({
  head: () =>
    createSeo({
      title: "Açık Rıza Metni | notwork",
      description:
        "notwork profil görünürlüğü, networking eşleştirmesi, etkinlik içeriği ve iletişim tercihleri için açık rıza seçenekleri.",
      path: "/acik-riza",
      keywords: ["notwork açık rıza", "notwork profil görünürlüğü"],
    }),
  component: ExplicitConsentPage,
});

const choices = [
  [
    "Networking ve etkinlik ürünleri",
    "Profil cevaplarımın, katkı/ihtiyaç alanlarımın ve etkinlik kodumun bağlantı önerileri, notwork match grupları, ntw.five görüşmeleri ve etkinlik içi topluluk deneyimi için kullanılmasına rıza gösterebilirim.",
  ],
  [
    "Profil ve içerik görünürlüğü",
    "Seçtiğim profil bilgilerinin, business kartımın, referanslarımın, yorumumun, puanımın ve yüklediğim görselin ilgili notwork alanlarında yayınlanmasına ayrı olarak rıza gösterebilirim.",
  ],
  [
    "AI destekli eşleştirme analizi",
    "Katkı, ihtiyaç ve problem cevaplarımın; ad, e-posta, telefon, kullanıcı adı ve fotoğrafım aktarılmadan OpenAI altyapısında analiz edilerek notwork match aday sıralaması ve Match/Five grup açıklamaları üretilmesine ayrı olarak rıza gösterebilirim. Bu öneriler hukuki veya benzer ölçüde önemli bir karar oluşturmaz; teknik hizmet yurt dışı altyapı kullanabilir.",
  ],
  [
    "Notwork modelini geliştirme",
    "Anonimleştirilmiş etkinlik cevaplarımın ve eşleşme sonuçlarının Notwork eşleştirme kurallarını değerlendirmek ve geliştirmek için kullanılmasına ayrıca izin verebilirim. Bu tercih isteğe bağlıdır; reddetmem etkinlik kaydını, Match veya Five kullanımını engellemez.",
  ],
  [
    "Kulis yazısının sahnede gösterilmesi",
    "İsimsiz yazdığım metnin notwork ekibi tarafından okunmasını, gerekirse tanıtıcı bilgilerin çıkarılmasını, onaylanırsa sahnede gösterilip katılımcılar ve uzman tarafından yorumlanmasını kabul edebilirim. Yazmak isteğe bağlıdır; yazmamam etkinliğe katılmamı engellemez.",
  ],
  [
    "Analiz ve pazarlama çerezleri",
    "Çerez penceresinde “Kabul et” dersem site kullanımımın ölçülmesine ve Meta Pixel ile OpenAI Measurement Pixel’in çalışmasına izin veririm. “Sadece zorunlu” dersem bunlar çalışmaz, siteyi kullanmaya devam ederim. Seçimimi sayfanın altından değiştirebilirim.",
  ],
  [
    "Etkinlik ve topluluk duyuruları",
    "Adımın ve e-posta adresimin notwork etkinlik, bilet ve topluluk duyuruları için kullanılmasına ve bana e-posta ile ticari elektronik ileti gönderilmesine izin veriyorum. İzin isteğe bağlıdır; dilediğim zaman ücretsiz ayrılabilirim. Bu tercih üyelik veya etkinlik katılımının şartı değildir. Bu sayfayı okumak ya da formu göndermek tek başına duyuru izni vermez.",
  ],
];

function ExplicitConsentPage() {
  return (
    <LegalPage
      page="/acik-riza"
      title="açık rıza metni"
      lead="Hangi isteğe bağlı işlemler için izin verebileceğini açıklar. Rıza; belirli bir işlem için, bilgilendirmeye dayalı ve özgür iradeyle verilir."
      updated="24 Aralık 2026"
      short={[
        "Her izin ayrı sorulur, hepsi isteğe bağlıdır.",
        "Hayır demen etkinliğe katılmanı engellemez.",
        "Verdiğin izni istediğin zaman geri çekebilirsin.",
      ]}
      sections={[
        ...choices.map(([title, text]) => ({ title, content: <p>{text}</p> })),
        {
          title: "Rızanı geri çekebilirsin",
          content: (
            <p>
              Verdiğin açık rızayı geleceğe etkili olacak şekilde her zaman geri çekebilirsin.
              Profil görünürlüğü, yayınlanan içerik veya iletişim tercihleri için{" "}
              <a href="mailto:berk@notwork.me?subject=notwork%20a%C3%A7%C4%B1k%20r%C4%B1za%20tercihi">
                berk@notwork.me
              </a>{" "}
              adresine yazabilirsin. Duyuru e-postasındaki abonelikten çık bağlantısıyla ücretsiz ve
              hesabına giriş yapmadan ayrılabilirsin. Duyuru iznini geri çekmen hesabını veya
              etkinlik kaydını kapatmaz. Kayıtlı etkinliğinle ilgili zorunlu hizmet bildirimleri
              tanıtım içermeden ayrıca iletilebilir. Geri çekme öncesindeki hukuka uygun işlemler
              bundan etkilenmez.
            </p>
          ),
        },
        {
          title: "Neler rızaya bağlı değil?",
          content: (
            <p>
              Bir formda yalnızca seçtiğin amaca yönelik açık rıza alınır. Pazarlama/duyuru izni
              ayrı ve isteğe bağlıdır. Zorunlu üyelik veya etkinlik işlemleri, uygun başka bir
              hukuki sebebe dayanıyorsa açık rıza şartına bağlanmaz.
            </p>
          ),
        },
      ]}
    >
      <a href="mailto:berk@notwork.me?subject=notwork%20a%C3%A7%C4%B1k%20r%C4%B1za%20tercihi">
        İznimi değiştirmek istiyorum
      </a>
    </LegalPage>
  );
}
