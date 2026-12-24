import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/kvkk")({
  head: () =>
    createSeo({
      title: "KVKK Aydınlatma Metni | notwork",
      description:
        "notwork profili, etkinlik kaydı, networking ağı, ntw.match.lab, ntw.five, ntw.wordcloud ve notwork kulis süreçlerinde kişisel verilerin nasıl işlendiğini inceleyin.",
      path: "/kvkk",
      keywords: ["notwork KVKK", "networking veri politikası", "notwork profil gizlilik"],
    }),
  component: KvkkPage,
});

const dataGroups = [
  [
    "Kimlik ve iletişim",
    "Ad soyad, kullanıcı adı, e-posta, telefon, Instagram ve LinkedIn bağlantıları.",
  ],
  [
    "Profil ve networking",
    "Profil fotoğrafı, meslek/rol, şirket ve staj geçmişi, yetenekler, katkılar, ihtiyaçlar, biyografi, referanslar, bağlantılar, etkinlik katılımı, NTW kodu ve business kart bilgileri.",
  ],
  [
    "Etkinlik ürünleri",
    "QR kaydı, etkinliğe özel yanıtlar, WordCloud cevapları, notwork match grup ve durum kayıtları, ntw.five problem/çözüm talepleri, görüşme mesajları, puan, yorum, fotoğraf ve ekibe özel notlar.",
  ],
  [
    "Duyuru ve iletişim tercihleri",
    "E-posta adresi, izin veya ret tercihi, tercih zamanı, kaynak ve gösterilen izin metninin sürümü; abonelikten çıkma kaydı ve gönderimle ilgili işlem kayıtları.",
  ],
  [
    "Başvuru ve anketler",
    "Sahne, ön başvuru, startup ve sunum formlarında yazdığın ad, iletişim, şirket ve proje bilgileri; etkinlik sonrası anket puanların ve yorumların.",
  ],
  [
    "notwork kulis yazıları",
    "Yalnızca yazdığın metin, gönderim zamanı ve onay durumu. Ad, telefon, e-posta veya profil istenmez, yazı bunlarla eşleştirilmez.",
  ],
  [
    "Teknik ve kullanım",
    "Çerezlere izin verirsen: rastgele oturum numarası, işlem zamanı, cihaz türü, sayfa görüntüleme, tıklama ve tıklamanın sayfadaki yeri, form gönderimi, kaydırma, sayfada kalma süresi, yönlendiren site ve kampanya. İzninden bağımsız olarak çerez tercihin kendi tarayıcında saklanır.",
  ],
];

const sections = [
  {
    id: "sorumlu",
    title: "Veri sorumlusu ve iletişim",
    body: [
      "Veri sorumlusu Berk Aktaş’tır (notwork · Kurucu ortak). İletişim ve KVKK başvuruları için berk@notwork.me adresini kullanabilirsiniz.",
      "İletişim adresi: Çınarlı, 1572/1. Sk. No:33, 35170 Konak/İzmir.",
    ],
  },
  {
    id: "toplama",
    title: "Verileri nasıl topluyoruz?",
    body: [
      "Veriler; notwork.me formları, etkinlik alanındaki QR akışları, profil ve business kart işlemleri, etkinlik değerlendirmeleri, topluluk başvuruları, destek talepleri, çerezler ve site kullanım kayıtları üzerinden elektronik ortamda toplanır.",
      "Bir notwork üyesinin başka bir üyeye yazdığı referans veya etkinlik ekibinin doğrulama/onay kayıtları da ilgili profil ile ilişkilendirilebilir.",
    ],
  },
  {
    id: "amac",
    title: "İşleme amaçları",
    body: [
      "Üyelik ve giriş işlemlerini yürütmek; etkinlik katılımını doğrulamak; profilleri, business kartları ve QR kodlarını oluşturmak; kişilerin kendi verilerini güncellemesini sağlamak; networking ağını göstermek ve topluluk güvenliğini korumak.",
      "ntw.match.lab ile kişilerin katkı, ihtiyaç ve niyetlerine göre bağlantı önerileri oluşturmak; ntw.five içinde problem, çözüm talebi, görüşme ve zaman akışını yürütmek; ntw.wordcloud sonuçlarını etkinlik sırasında toplu veya anonim biçimde göstermek.",
      "Ayrı açık rıza verilmesi halinde katkı, ihtiyaç ve problem cevaplarından AI destekli aday sıralaması ve gruba özel kısa analizler üretmek; ayrıca bundan bağımsız ve isteğe bağlı model geliştirme izni verilmişse anonimleştirilmiş etkinlik cevaplarıyla Notwork eşleştirme kurallarını değerlendirmek ve geliştirmek.",
      "Tercihiniz varsa etkinlik, bilet ve topluluk duyurularını e-posta ile göndermek; izin ve ret tercihlerinizi yönetmek ve duyuru almak istemeyen adresleri sonraki gönderimlerden çıkarmak.",
      "Başvuru, sunum, startup ve sponsorluk taleplerini değerlendirmek; etkinlik geri bildirimlerini analiz etmek; açık rıza verilen yorum ve görselleri notwork sayfalarında yayınlamak; site güvenliği, hata tespiti, performans ve istatistik çalışmalarını yürütmek.",
    ],
  },
  {
    id: "hukuk",
    title: "Hukuki sebepler",
    body: [
      "Üyelik, giriş ve talep ettiğiniz etkinlik hizmetlerinin sağlanması için gerekli kimlik, iletişim ve işlem bilgileri KVKK madde 5/2-c kapsamında sözleşmenin kurulması veya ifası için işlenir. Güvenlik ve kötüye kullanımın önlenmesine yönelik gerekli teknik kayıtlar, temel haklarınıza zarar vermemek koşuluyla madde 5/2-f kapsamındaki meşru menfaate dayanır. Hak arama ve uyuşmazlıklara ilişkin gerekli kayıtlar madde 5/2-e; kanunen zorunlu kayıtlar madde 5/2-ç kapsamında saklanır.",
      "Etkinlik, bilet ve topluluk tanıtımlarının e-posta ile iletilmesi için kullanılan ad ve e-posta bilgileri, isteğe bağlı seçiminiz doğrultusunda KVKK madde 5/1 kapsamında açık rızaya dayanır. Ticari elektronik ileti onayı ayrıca 6563 sayılı Kanun kapsamındadır. İzin ve ret kayıtları, tercihinizi uygulamak ve gerektiğinde ispat etmek amacıyla sınırlı olarak tutulur. Üyelik veya geçmiş etkinlik katılımı tek başına pazarlama izni sayılmaz. Aydınlatma metni bilgi verme amacı taşır ve onaya bağlı değildir. Profilin herkese açık gösterilmesi, fotoğraf/yorum yayınlanması veya etkinlik dışı tanıtım iletişimi gibi açık rıza gerektiren işlemler için form üzerinde ayrı seçim sunulur. Ticari elektronik ileti izni ayrıca ve isteğe bağlı alınır.",
    ],
  },
  {
    id: "gorunurluk",
    title: "Görünürlük, eşleştirme ve referanslar",
    body: [
      "Ad, profil fotoğrafı, rol, yetenek ve kısa profil bilgileri tercih edilen görünürlük ayarına göre networking ağında veya business kartta gösterilebilir. E-posta ve telefon gibi doğrudan iletişim bilgileri yalnızca kullanıcının seçimi ve ürün erişim kuralları çerçevesinde görüntülenir.",
      "notwork match ve bağlantı önerileri, form cevapları ile profil etiketlerini karşılaştıran kurallı/otomatik sistemlerden yararlanabilir. Bu sistemler kişi hakkında hukuki sonuç doğuran veya benzer ölçüde önemli, yalnızca otomatik bir karar vermez; öneriler etkinlik deneyimini kolaylaştırmak içindir.",
      "Networking sayfasındaki “sana kim iyi gelir?” aramasına yazdığın metin yalnızca tarayıcında karşılaştırılır; bize gönderilmez ve kaydedilmez.",
      "AI destekli Match/Five analizinde ad, e-posta, telefon, kullanıcı adı ve fotoğraf OpenAI API’ye gönderilmez. Yalnızca açık rıza veren katılımcıların katkı, ihtiyaç, kategori ve problem cevaplarının sınırlandırılmış bir kopyası aday sıralaması veya tek cümlelik grup analizi üretmek için işlenir. API yanıt vermediğinde kurallı eşleştirme sistemi çalışmaya devam eder.",
      "Referanslar yalnızca doğrulanmış notwork üyelerince yazılabilir; profil sahibi ve notwork ekibi uygunsuz içerikleri bildirebilir, gizleyebilir veya kaldırılmasını isteyebilir.",
    ],
  },
  {
    id: "kulis",
    title: "notwork kulis yazıları",
    body: [
      "Kulis gecesinde iş hayatında yaşadığın mobbingi isimsiz yazabilirsin. Yazmak isteğe bağlıdır. Yazını önce notwork ekibi okur; onaylanan yazılar sahne ekranında gösterilir, sahnede konuşulur ve etkinliğe katılan psikolog veya avukat tarafından yorumlanabilir. Bu yorum kişisel danışmanlık yerine geçmez.",
      "Kendinin veya başkasının adını, şirketini, iletişim veya sağlık bilgisini yazma. Ekip, kişiyi tanıtabilecek ifadeleri yayından önce çıkarabilir veya yazıyı reddedebilir. Çok özel ayrıntılar, isim olmasa da seni tanıyan birine kim olduğunu düşündürebilir.",
      "Gönderdikten sonra sayfayı kapatmadan yazını geri çekebilirsin. Sayfayı kapattıktan sonra hangi yazının sana ait olduğunu bilemeyiz; silinmesini istersen yazının metnini bize iletmen gerekir. Yazılar en geç 30 gün içinde otomatik silinir. Kulis yazma, onay ve sahne sayfalarında analiz veya reklam aracı çalışmaz.",
    ],
  },
  {
    id: "aktarim",
    title: "Aktarım ve hizmet sağlayıcılar",
    body: [
      "Veriler; barındırma ve veri saklama için Netlify/Netlify Blobs, kod ve dağıtım altyapısı için GitHub, e-posta iletişimi için Google/Gmail ve kullanıldığı ölçüde Resend ve güvenlik/yedekleme hizmeti veren teknik sağlayıcılarla amaçla sınırlı olarak paylaşılabilir.",
      "Yeni etkinlik kaydı, sahne başvurusu, ön başvuru, duyuru kaydı ve anket yanıtı geldiğinde ekibimize Telegram üzerinden bildirim gider. Bu bildirim, formda yazdığın ad, iletişim bilgisi ve başvuru metnini içerebilir. Kulis yazıları Telegram’a gönderilmez.",
      "Bilet satışı biletimGO üzerinden yapılır. Ödeme ve alıcı bilgilerini biletimGO kendi koşullarıyla işler; kart bilgilerin notwork.me’ye girilmez.",
      "AI destekli eşleştirme ve grup analizi açık olduğunda sınırlandırılmış katkı, ihtiyaç, kategori ve problem cevapları OpenAI API ile paylaşılabilir. İsteklerde doğrudan kimlik ve iletişim bilgileri yer almaz ve yanıt saklama seçeneği kapalı kullanılır. OpenAI’nin yurt dışındaki altyapısının kullanılması yurt dışına veri aktarımı doğurabilir; bu işlem kayıt ekranındaki ayrı açık rıza seçimine dayanır.",
      "Analitik veya pazarlama çerezlerine izin verilirse Meta Pixel ve OpenAI Measurement Pixel çalışır. Etkinlik sayfalarındaki Google Haritalar alanı yüklendiğinde Google, IP adresin gibi bağlantı bilgilerini alabilir. YouTube, Instagram, LinkedIn, WhatsApp ve harici bilet bağlantıları açıldığında ilgili platformların kendi gizlilik koşulları uygulanır.",
      "Bu hizmetlerin yurt dışındaki altyapılarının kullanılması, verilerin yurt dışına aktarılmasına yol açabilir. KVKK madde 9 kapsamında uygulanabilir bir aktarım şartı ve gerekli güvenceler sağlanmalıdır. Duyuru izni, tek başına yurt dışına veri aktarımı izni değildir. Kanuni zorunluluk halinde yetkili kurumlarla amaçla sınırlı paylaşım yapılabilir.",
    ],
  },
  {
    id: "saklama",
    title: "Saklama ve silme",
    body: [
      "Veriler, ilgili üyelik veya etkinlik süreci ve işleme amacı devam ettiği sürece; sonrasında ise yasal yükümlülükler, uyuşmazlık süreleri ve güvenli yedekleme gereksinimleriyle sınırlı olarak saklanır. Duyuru izni geri çekildiğinde adres yeni duyuru gönderimlerinden çıkarılır. Tekrar gönderimi önlemek için gerekli ret kaydı ile izin ve ret işlemlerinin ispatı için gerekli kayıtlar, ilgili yükümlülük ve hak arama süreleriyle sınırlı olarak tutulabilir; bunlar tanıtım göndermek için kullanılamaz. Abonelikten çıkma hesabı veya etkinlik kaydını silmez.",
      "İşleme sebebi ortadan kalktığında veriler periyodik kontrollerle veya talep üzerine silinir, yok edilir ya da anonim hale getirilir. Yayındaki profil, business kart, referans, yorum ve fotoğraflar için gizleme, düzeltme veya kaldırma talebi iletebilirsiniz.",
    ],
  },
  {
    id: "guvenlik",
    title: "Güvenlik",
    body: [
      "Yetkilendirme, oturum kontrolü, sınırlı admin erişimi, yedekleme ve kayıt takibi gibi teknik/idari tedbirler uygulanır. Şifreler açık metin olarak yayınlanmaz; hesap bilgilerinizi başkalarıyla paylaşmamanız gerekir.",
    ],
  },
  {
    id: "haklar",
    title: "Haklarınız ve başvuru",
    body: [
      "KVKK madde 11 kapsamında verilerinizin işlenip işlenmediğini öğrenme, bilgi ve aktarım yapılan tarafları isteme, amacına uygun kullanımı öğrenme, eksik/yanlış veriyi düzeltme, şartları varsa silme veya yok etme, bu işlemlerin üçüncü kişilere bildirilmesini isteme, yalnızca otomatik analiz sonucu aleyhinize çıkan sonuca itiraz etme ve zarar halinde giderim talep etme haklarına sahipsiniz.",
      "Talebinizi kimliğinizi doğrulamaya elverişli bilgilerle berk@notwork.me adresine iletebilirsiniz. Başvurular, niteliğine göre en kısa sürede ve en geç 30 gün içinde sonuçlandırılır.",
    ],
  },
];

function KvkkPage() {
  return (
    <LegalPage
      page="/kvkk"
      title="KVKK aydınlatma metni"
      lead="Hangi veriyi neden kullandığımızı ve neleri seçebileceğini burada bulursun."
      updated="24 Aralık 2026"
      short={[
        "Kart bilgin notwork.me’ye girilmez, ödemeyi biletimGO alır.",
        "Kulis yazılarında adını, telefonunu veya e-postanı istemeyiz.",
        "Verini görmek, düzeltmek veya sildirmek için bize yazabilirsin.",
      ]}
      sections={[
        {
          id: "veriler",
          title: "Hangi verileri işliyoruz?",
          content: dataGroups.map(([name, text]) => (
            <p key={name}>
              <b>{name}:</b> {text}
            </p>
          )),
        },
        ...sections.map(({ id, title, body }) => ({
          id,
          title,
          content: body.map((paragraph) => <p key={paragraph}>{paragraph}</p>),
        })),
      ]}
    >
      <a href="mailto:berk@notwork.me?subject=notwork%20KVKK%20ba%C5%9Fvurusu">
        KVKK başvurusu gönder
      </a>
    </LegalPage>
  );
}
