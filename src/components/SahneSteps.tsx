import { MessageCircleHeart, Mic, PencilLine } from "lucide-react";

const steps = [
  {
    icon: Mic,
    title: "3 başarısızlık hikayesi dinle",
    text: "Olmayanı ilk ağızdan duy, ilham al.",
  },
  {
    icon: PencilLine,
    title: "Network beklentini yaz",
    text: "Ne yaptığını ve kimi aradığını anlat.",
  },
  {
    icon: MessageCircleHeart,
    title: "Doğru bağlantınla eşleş",
    text: "Networking'de o kişiyle tanış.",
  },
];

/** What a notwork sahne ticket gets you. Spans only: it renders inside the ticket page's paragraph. */
export function SahneSteps() {
  return (
    <span className="ep-steps">
      <span>notwork sahne, başarısızlık hikayelerinin anlatıldığı gece.</span>
      {steps.map((step) => (
        <span key={step.title} className="ep-steps-row">
          <step.icon aria-hidden="true" />
          <span>
            <strong>{step.title}</strong>
            {step.text}
          </span>
        </span>
      ))}
    </span>
  );
}
