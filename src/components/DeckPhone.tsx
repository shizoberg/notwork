import { useState } from "react";

const screens = [
  { id: "soru", name: "Canlı soru", text: "Cevabını yaz, sahnedeki ekranda belirsin." },
  { id: "match", name: "Match", text: "Ne aradığına göre seni küçük bir grupla buluşturur." },
  { id: "five", name: "Five", text: "Bir dert seç, beş kişilik masada çözüm arayın." },
] as const;

/** The app guests use on the night, small enough to try. All names and answers are examples. */
export function DeckApp() {
  const [at, setAt] = useState(0);
  return (
    <div className="sn-app">
      <div className="sn-tabs" role="group" aria-label="Uygulama ekranı">
        {screens.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={at === index}
            onClick={() => setAt(index)}
          >
            <strong>{item.name}</strong>
            <span>{item.text}</span>
          </button>
        ))}
      </div>
      <div className="sn-phone" key={screens[at].id}>
        <div className="sn-screen">{at === 0 ? <Question /> : at === 1 ? <Match /> : <Five />}</div>
      </div>
    </div>
  );
}

const answers = ["cesaret", "erteledim", "para", "yanlış ekip", "korktum"];
function Question() {
  const [mine, setMine] = useState<string[]>([]);
  return (
    <>
      <h3>Seni en çok ne durdurdu?</h3>
      <p className="sn-cloud" aria-live="polite">
        {["zaman", ...mine, "mükemmeliyet"].map((word) => (
          <span key={word} data-mine={mine.includes(word)}>
            {word}
          </span>
        ))}
      </p>
      <div className="sn-chips">
        {answers.map((word) => (
          <button
            key={word}
            type="button"
            disabled={mine.includes(word)}
            onClick={() => setMine((now) => [...now, word])}
          >
            {word}
          </button>
        ))}
      </div>
    </>
  );
}

const groups = {
  "Ekip arkadaşı": [
    ["Ece", "Tasarımcı"],
    ["Mert", "Yazılımcı"],
  ],
  "İlk müşteri": [
    ["Deniz", "Kafe sahibi"],
    ["Selin", "Pazarlamacı"],
  ],
  "Yeni bir iş": [
    ["Can", "İnsan kaynakları"],
    ["Ada", "Girişimci"],
  ],
};
type Need = keyof typeof groups;
function Match() {
  const [need, setNeed] = useState<Need | null>(null);
  return (
    <>
      <h3>{need ? "grubun hazır!" : "Ne arıyorsun?"}</h3>
      {need ? (
        <ul className="sn-group" key={need} aria-live="polite">
          <li>
            <b>Sen</b>
            {need} arıyorsun
          </li>
          {groups[need].map(([name, work]) => (
            <li key={name}>
              <b>{name}</b>
              {work}
            </li>
          ))}
        </ul>
      ) : (
        <p>Birini seç, seni kiminle tanıştıracağımızı gör.</p>
      )}
      <div className="sn-chips">
        {(Object.keys(groups) as Need[]).map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={need === item}
            onClick={() => setNeed(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </>
  );
}

const problems = ["İlk müşterimi nasıl bulurum?", "Ekibim dağılıyor", "İşimi bırakmalı mıyım?"];
function Five() {
  const [table, setTable] = useState<number | null>(null);
  return (
    <>
      <h3>Hangi masaya oturuyorsun?</h3>
      <ul className="sn-tables">
        {problems.map((problem, index) => (
          <li key={problem}>
            <button type="button" aria-pressed={table === index} onClick={() => setTable(index)}>
              <b>{problem}</b>
              {table === index ? "Yerin hazır, 5 / 5 kişi" : `${index + 2} / 5 kişi`}
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

const seats = [
  { who: "Ece", text: "Önce tanıdığın on kişiyi ara." },
  { who: "Mert", text: "Ücretsiz bir deneme günü yap." },
  { who: "Selin", text: "Seni kimin tavsiye edeceğini bul." },
  { who: "Can", text: "Bana anlat, ilk müşterin ben olayım." },
];
/** A Five table: tap an empty chair and that guest shares an idea. */
export function FiveTable() {
  const [taken, setTaken] = useState<number[]>([]);
  const last = taken.at(-1);
  const full = taken.length === seats.length;
  return (
    <div className="sn-five">
      <div className="sn-round">
        <p aria-live="polite">
          {last === undefined ? (
            <>
              <b>Senin derdin</b>
              İlk müşterimi nasıl bulurum?
            </>
          ) : (
            <span key={last}>
              <b>{seats[last].who}</b>
              {seats[last].text}
            </span>
          )}
        </p>
        <span className="sn-seat" data-taken>
          Sen
        </span>
        {seats.map((seat, index) => (
          <button
            key={seat.who}
            type="button"
            className="sn-seat"
            data-taken={taken.includes(index) || undefined}
            aria-label={taken.includes(index) ? seat.who : "Boş sandalye, dokun"}
            onClick={() => setTaken((now) => [...now.filter((item) => item !== index), index])}
          >
            {taken.includes(index) ? seat.who : "+"}
          </button>
        ))}
      </div>
      <p className="sn-hint">
        {full ? "Masa doldu. Dört yeni fikrin var." : "Boş sandalyelere dokun, masa dolsun."}
      </p>
    </div>
  );
}
