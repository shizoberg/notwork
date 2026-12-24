const steps = [
  { title: ["3 başarısızlık", "hikayesi dinle"], text: "Olmayanı ilk ağızdan duy, ilham al." },
  { title: ["Network", "beklentini yaz"], text: "Ne yaptığını ve kimi aradığını anlat." },
  { title: ["Doğru kişiyle", "eşleş"], text: "Networking'de onunla tanış." },
];

/** What a notwork sahne ticket gets you. Spans only: it renders inside the ticket page's paragraph. */
export function SahneSteps() {
  return (
    <span className="ep-steps">
      <span>notwork sahne, başarısızlık hikayelerinin anlatıldığı gece.</span>
      {steps.map(({ title, text }) => (
        <span key={title[0]} className="ep-steps-row">
          <strong>
            {title[0]} <br />
            {title[1]}
          </strong>
          <small>{text}</small>
        </span>
      ))}
    </span>
  );
}
