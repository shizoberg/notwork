import { useState, type ReactNode } from "react";

export type EventNightPart = { title: string; text: ReactNode };
export type EventNightDemo = {
  /** Kulis stories reach the screen when sent; sahne stories are on stage from the start. */
  kind: "kulis" | "sahne";
  examples: { text: string; replies: [who: string, text: string][] }[];
};

const demoCopy = {
  kulis: {
    title: "bir örnek dene",
    phone: "Telefonun",
    send: "İsimsiz gönder",
    next: "Başka örnek",
    waiting: "Yaşadıklarını isimsiz yaz.",
    note: "Hikayen %100 anonim. Kimliğin kulis’te güvende, hikayen aramızda. Buradaki yazılar ve yorumlar örnek, hiçbir şey gönderilmez.",
  },
  sahne: {
    title: "salonda gibi dene",
    phone: "Sahnedeki hikaye",
    send: "Mikrofonu al",
    next: "Başka hikaye",
    waiting: "",
    note: "Hikayeler ve sorular örnek.",
  },
};

/** What happens on the night, in the order guests live it, with a small version to try. */
export function EventNight({ parts, demo }: { parts: EventNightPart[]; demo?: EventNightDemo }) {
  return (
    <section className="ep-night">
      <div className="ev-in">
        <h2>o akşam ne olacak?</h2>
        <div className="ep-night-grid">
          <ul>
            {parts.map(({ title, text }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          {demo && <NightDemo {...demo} />}
        </div>
      </div>
    </section>
  );
}

export function NightDemo({ kind, examples }: EventNightDemo) {
  const [index, setIndex] = useState(0);
  const [sent, setSent] = useState(false);
  const copy = demoCopy[kind];
  const example = examples[index];
  const onStage = kind === "sahne" || sent;
  return (
    <div className="nd" role="group" aria-label={copy.title}>
      <div className="nd-stage" aria-live="polite">
        {onStage ? (
          <p key={example.text} className="nd-story">
            {example.text}
          </p>
        ) : (
          <p className="nd-wait">{copy.waiting}</p>
        )}
      </div>
      {sent ? (
        <ul className="nd-replies" aria-live="polite">
          {example.replies.map(([who, text]) => (
            <li key={text}>
              <b>{who}</b>
              {text}
            </li>
          ))}
        </ul>
      ) : (
        kind === "kulis" && (
          <div className="nd-phone">
            <b>{copy.phone}</b>
            <p>{example.text}</p>
          </div>
        )
      )}
      <button
        type="button"
        data-analytics-label={`${kind} demo · ${sent ? "sonraki" : "gönder"}`}
        onClick={() => {
          if (sent) setIndex((index + 1) % examples.length);
          setSent(!sent);
        }}
      >
        {sent ? copy.next : copy.send}
      </button>
      <p className="nd-note">{copy.note}</p>
    </div>
  );
}

export const kulisDemo: EventNightDemo = {
  kind: "kulis",
  examples: [
    {
      text: "Toplantılarda sözüm sürekli kesiliyordu. Bir hafta sonra fikrimi başkası sunuyordu.",
      replies: [
        ["Salondan", "Aynısını yaşadım. Fikrimi önce yazılı paylaşmaya başladım."],
        ["Psikolog", "Sürekli susturulmak insana kendinden şüphe ettirir. Sorun sende değil."],
      ],
    },
    {
      text: "İzin istediğim her hafta sonu bana yeni iş veriliyordu.",
      replies: [
        ["Salondan", "Ekipçe konuşunca değişti. Tek başına olmuyor."],
        ["Avukat", "Mesajları ve tarihleri sakla. Yazılı kayıt elini güçlendirir."],
      ],
    },
  ],
};

export const sahneDemo: EventNightDemo = {
  kind: "sahne",
  examples: [
    {
      text: "İlk girişimim sekiz ayda battı. En zoru bunu ekibe söylemekti.",
      replies: [
        ["Sen", "Bırakman gerektiğini ne zaman anladın?"],
        ["Sahneden", "Maaşları konuşmaktan kaçtığım gün."],
      ],
    },
    {
      text: "Sevmediğim işte üç yıl kaldım. Herkes çok başarılı olduğumu sanıyordu.",
      replies: [
        ["Sen", "Ben de tam oradayım. İlk adımın neydi?"],
        ["Sahneden", "Bir kişiye doğruyu söylemek."],
      ],
    },
  ],
};
