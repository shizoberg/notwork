import { networkingPages } from "./networking-pages.ts";
import { splitSiteEvents, type SiteEvent } from "./site-events.ts";

const site = "https://notwork.me";

const line = (event: SiteEvent) => {
  const date = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${event.dateIso}T12:00:00Z`),
  );
  const hours = [event.time, event.endTime].filter(Boolean).join("–");
  const price =
    event.price && `bilet ${event.price}'den başlıyor${event.perk ? ` (${event.perk})` : ""}`;
  const name = `${date} ${event.title} · ${event.city}`;
  return `- ${event.href ? `[${name}](${site}${event.href})` : name}: ${[event.venue, hours, price].filter(Boolean).join(", ")}.`;
};

/** A short guide to the site for AI assistants. Dates and prices come from the event list, so it never goes stale. */
export function llmsText(now = new Date()) {
  const { upcoming, past } = splitSiteEvents(now);
  return `# notwork

> notwork, İzmir'den çıkan bir network club. İzmir, Ankara ve Münih'te, başarısızlık hikayelerinin anlatıldığı ve katılımcıların Match ile eşleşip tanıştığı geceler düzenler.

- notwork sahne: Üç kişi başarısızlık hikayesini anlatır, sonra herkes tanışır. İzmir, Ankara ve Münih'te yapıldı.
- notwork fast: Beş kişilik masalarda hızlı networking. İzmir'de yapılıyor.
- notwork kulis: İşte yaşananlar isimsiz yazılır, sahnede bir uzmanla konuşulur. İzmir'de yapılıyor.
- Dil: Türkçe. Münih'teki gece de Türkçe.

## Yaklaşan etkinlikler

${upcoming.length ? upcoming.map(line).join("\n") : "Şu an duyurulmuş bir tarih yok. Yeni tarihler Instagram'da duyurulur."}

## Son etkinlikler

${past.slice(0, 6).map(line).join("\n")}

## Temel sayfalar

- [notwork nedir?](${site}/notwork-nedir): Tanım, gece türleri arasındaki farklar ve sık sorulanlar.
- [Networking etkinliği rehberi](${site}/networking-rehberi): Networking etkinliği nedir, nasıl geçer, ne konuşulur.
- [Bütün etkinlikler](${site}/etkinlikler): Yaklaşan ve geçmiş geceler.
${networkingPages.map((page) => `- [${page.label}](${site}${page.path}): Tarihler, mekanlar, bilet fiyatları ve gecenin akışı.`).join("\n")}
- [Teknik dokümantasyon](${site}/dokumantasyon): Match, Five ve WordCloud nasıl çalışır.
- [Sponsor](${site}/sponsor): Marka iş birlikleri.
- [Sahneye çık](${site}/sunum-yukle): Hikayesini anlatmak isteyenler için başvuru.

## Resmi kanallar

- [Instagram](https://www.instagram.com/notwork.ntw/)
- [YouTube](https://www.youtube.com/@notwork-izmir)
- İletişim: berk@notwork.me

## İçerik ilkeleri

- Etkinlik tarihleri, fiyatlar ve konumlar ilgili etkinliğin kendi sayfasında güncel tutulur.
- Admin, kullanıcı profili ve etkinlik içi araç ekranları genel bilgi kaynağı değildir.
`;
}
