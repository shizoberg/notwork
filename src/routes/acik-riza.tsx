import { Link, createFileRoute } from "@tanstack/react-router";
import {
  BrainCircuit,
  CheckCircle2,
  Cookie,
  Eye,
  Mail,
  MessageSquareText,
  Network,
  ShieldCheck,
} from "lucide-react";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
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
  {
    icon: Network,
    title: "Networking ve etkinlik ürünleri",
    text: "Profil cevaplarımın, katkı/ihtiyaç alanlarımın ve etkinlik kodumun bağlantı önerileri, notwork match grupları, ntw.five görüşmeleri ve etkinlik içi topluluk deneyimi için kullanılmasına rıza gösterebilirim.",
  },
  {
    icon: Eye,
    title: "Profil ve içerik görünürlüğü",
    text: "Seçtiğim profil bilgilerinin, business kartımın, referanslarımın, yorumumun, puanımın ve yüklediğim görselin ilgili notwork alanlarında yayınlanmasına ayrı olarak rıza gösterebilirim.",
  },
  {
    icon: BrainCircuit,
    title: "AI destekli eşleştirme analizi",
    text: "Katkı, ihtiyaç ve problem cevaplarımın; ad, e-posta, telefon, kullanıcı adı ve fotoğrafım aktarılmadan OpenAI altyapısında analiz edilerek notwork match aday sıralaması ve Match/Five grup açıklamaları üretilmesine ayrı olarak rıza gösterebilirim. Bu öneriler hukuki veya benzer ölçüde önemli bir karar oluşturmaz; teknik hizmet yurt dışı altyapı kullanabilir.",
  },
  {
    icon: BrainCircuit,
    title: "Notwork modelini geliştirme",
    text: "Anonimleştirilmiş etkinlik cevaplarımın ve eşleşme sonuçlarının Notwork eşleştirme kurallarını değerlendirmek ve geliştirmek için kullanılmasına ayrıca izin verebilirim. Bu tercih isteğe bağlıdır; reddetmem etkinlik kaydını, Match veya Five kullanımını engellemez.",
  },
  {
    icon: MessageSquareText,
    title: "Kulis yazısının sahnede gösterilmesi",
    text: "İsimsiz yazdığım metnin notwork ekibi tarafından okunmasını, gerekirse tanıtıcı bilgilerin çıkarılmasını, onaylanırsa sahnede gösterilip katılımcılar ve uzman tarafından yorumlanmasını kabul edebilirim. Yazmak isteğe bağlıdır; yazmamam etkinliğe katılmamı engellemez.",
  },
  {
    icon: Cookie,
    title: "Analiz ve pazarlama çerezleri",
    text: "Çerez penceresinde “Kabul et” dersem site kullanımımın ölçülmesine ve Meta Pixel ile OpenAI Measurement Pixel’in çalışmasına izin veririm. “Sadece zorunlu” dersem bunlar çalışmaz, siteyi kullanmaya devam ederim. Seçimimi sayfanın altından değiştirebilirim.",
  },
  {
    icon: Mail,
    title: "Etkinlik ve topluluk duyuruları",
    text: "Adımın ve e-posta adresimin notwork etkinlik, bilet ve topluluk duyuruları için kullanılmasına ve bana e-posta ile ticari elektronik ileti gönderilmesine izin veriyorum. İzin isteğe bağlıdır; dilediğim zaman ücretsiz ayrılabilirim. Bu tercih üyelik veya etkinlik katılımının şartı değildir. Bu sayfayı okumak ya da formu göndermek tek başına duyuru izni vermez.",
  },
];

function ExplicitConsentPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteNav />
      <main>
        <section className="mx-auto max-w-4xl px-5 pb-8 pt-10 sm:pt-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-black uppercase tracking-[0.15em] text-primary-deep">
            <ShieldCheck className="h-4 w-4" />
            tercihlerin sende
          </div>
          <h1 className="mt-6 font-display text-4xl font-black leading-[0.92] tracking-[-0.055em] sm:text-6xl">
            Açık Rıza Metni
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
            Bu metin, hangi isteğe bağlı işlemler için rıza verebileceğini açıklar.{" "}
            <Link to="/kvkk" className="font-black text-primary-deep underline">
              KVKK Aydınlatma Metni
            </Link>{" "}
            ise verilerin nasıl işlendiğine dair bilgilendirmedir; iki metin birbirinden ayrıdır.
          </p>
          <div className="mt-6 rounded-3xl border border-primary/20 bg-primary/10 p-5 text-sm leading-6 text-foreground/70">
            <strong className="text-foreground">Son güncelleme:</strong> 24 Aralık 2026. Rıza;
            belirli bir işlem için, bilgilendirmeye dayalı ve özgür iradeyle verilir.
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-5 pb-16">
          <div className="grid gap-4">
            {choices.map((choice) => {
              const Icon = choice.icon;
              return (
                <article
                  key={choice.title}
                  className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-start gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/12 text-primary-deep">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="text-xl font-black tracking-tight">{choice.title}</h2>
                      <p className="mt-2 text-sm leading-7 text-muted-foreground">{choice.text}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <article className="mt-4 rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)]">
            <div className="flex items-start gap-4">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-primary-deep" />
              <div>
                <h2 className="text-xl font-black tracking-tight">Rızanı geri çekebilirsin</h2>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">
                  Verdiğin açık rızayı geleceğe etkili olacak şekilde her zaman geri çekebilirsin.
                  Profil görünürlüğü, yayınlanan içerik veya iletişim tercihleri için{" "}
                  <a
                    className="font-black text-primary-deep underline"
                    href="mailto:berk@notwork.me?subject=notwork%20a%C3%A7%C4%B1k%20r%C4%B1za%20tercihi"
                  >
                    berk@notwork.me
                  </a>{" "}
                  adresine yazabilirsin. Duyuru e-postasındaki abonelikten çık bağlantısıyla
                  ücretsiz ve hesabına giriş yapmadan ayrılabilirsin. Duyuru iznini geri çekmen
                  hesabını veya etkinlik kaydını kapatmaz. Kayıtlı etkinliğinle ilgili zorunlu
                  hizmet bildirimleri tanıtım içermeden ayrıca iletilebilir. Geri çekme öncesindeki
                  hukuka uygun işlemler bundan etkilenmez.
                </p>
              </div>
            </div>
          </article>

          <p className="mt-5 rounded-3xl border border-primary/20 bg-primary/10 p-5 text-sm leading-7 text-foreground/65">
            Bir formda yalnızca seçtiğin amaca yönelik açık rıza alınır. Pazarlama/duyuru izni ayrı
            ve isteğe bağlıdır. Zorunlu üyelik veya etkinlik işlemleri, uygun başka bir hukuki
            sebebe dayanıyorsa açık rıza şartına bağlanmaz.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
