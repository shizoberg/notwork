import { Faq } from "@/components/Faq";
import { pastNights } from "@/routes/etkinlikler";

const nights = [
  [
    "notwork sahne",
    "Üç kişi başarısızlık hikayesini anlatır, sonra herkes tanışır.",
    "Dinleyip tanışmak isteyen",
    "İzmir, Ankara, Münih",
  ],
  [
    "notwork fast",
    "Beş kişilik masalarda derdini yazarsın, masan çözüm arar.",
    "Çok kişiyle konuşmak isteyen",
    "İzmir",
  ],
  [
    "notwork kulis",
    "İşte yaşananlar isimsiz yazılır, sahnede bir uzmanla konuşulur.",
    "İş hayatını konuşmak isteyen",
    "İzmir",
  ],
];

const questions = [
  {
    q: "notwork diğer networking etkinliklerinden nasıl ayrılıyor?",
    a: "Geceler başarı değil başarısızlık hikayesiyle başlar. Sonra Match, ne aradığına ve neye yardım edebileceğine bakıp seni uygun kişilerle buluşturur. Kimin yanına gideceğini kendin aramazsın.",
  },
  {
    q: "Match nedir?",
    a: "Match, notwork'ün gecede kullandığı eşleştirme aracı. Telefonundan ne aradığını ve ne sunabileceğini yazarsın, seni üç kişilik bir gruba koyar. Yeni tur istersen farklı kişilerle eşleşirsin.",
  },
  {
    q: "notwork'ü kim kurdu?",
    a: "notwork'ü Berk Aktaş ve Armağan kurdu. Topluluk İzmir'den çıktı. Bize berk@notwork.me adresinden yazabilirsin.",
  },
  {
    q: "notwork'e nasıl katılırım?",
    a: "Etkinlikler sayfasından şehrini ve geceni seç, biletini al. Tek başına gelebilirsin. Match için o akşam telefonundan kısa bir kayıt yaparsın.",
  },
];

/** notwork in plain facts, for people and assistants asking what it is. */
export function NotworkFacts() {
  const past = pastNights(["İzmir", "Ankara", "Münih"]);
  const first = past[past.length - 1];
  return (
    <>
      <section className="gd ev-in">
        <h2>notwork nedir?</h2>
        <p>
          notwork, İzmir'den çıkan bir network club. İzmir, Ankara ve Münih'te, başarısızlık
          hikayelerinin anlatıldığı ve katılımcıların uygulamayla eşleşip tanıştığı geceler
          düzenler. Takvimimizde {first.date} tarihinden bugüne {past.length} gece var.
        </p>
        <h2>notwork sahne, fast ve kulis arasındaki fark ne?</h2>
        <table>
          <thead>
            <tr>
              <th scope="col">Gece</th>
              <th scope="col">Ne oluyor?</th>
              <th scope="col">Kime uygun?</th>
              <th scope="col">Nerede?</th>
            </tr>
          </thead>
          <tbody>
            {nights.map(([name, flow, audience, cities]) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td data-label="Ne oluyor?">{flow}</td>
                <td data-label="Kime uygun?">{audience}</td>
                <td data-label="Nerede?">{cities}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Faq items={questions} />
    </>
  );
}
