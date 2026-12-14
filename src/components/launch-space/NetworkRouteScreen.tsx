import { useState } from "react";
import { ArrowLeft, ArrowRight, Route } from "lucide-react";
import { networkRouteReason } from "@/lib/network-route";

export type RoutePerson = {
  id: string; name: string; intro: string; jobTitle?: string;
  offers: string[]; offersDetail: string; needs: string; isSelf?: boolean;
};
export function NetworkRouteScreen({ people, self, onSelect, onBack, demo = false }: {
  people: RoutePerson[]; self?: RoutePerson; onSelect: (person: RoutePerson) => void;
  onBack: () => void; demo?: boolean;
}) {
  const [step, setStep] = useState(0);
  const index = Math.min(step, Math.max(0, people.length - 1));
  const person = people[index];
  return <section className="ls-route-screen">
    <button className="ls-secondary ls-route-back" onClick={onBack}><ArrowLeft size={16} /> My Space</button>
    {demo && <small className="ls-route-demo">Örnek veriler · gerçek katılımcılar değil</small>}
    <div className="ls-route-screen-heading"><Route size={26} /><h1>Rota</h1></div>
    <p>Bir sohbetle başla. Bir sonraki bağlantını keşfet.</p>
    <div className="ls-route-progress" aria-label="Tanışma adımları">
      {people.map((p, i) => <button key={p.id} aria-label={`${i + 1}. kişi: ${p.name}`} aria-current={index === i ? "step" : undefined} onClick={() => setStep(i)}>{i + 1}</button>)}
    </div>
    {person ? <article className="ls-route-person">
      <small>{index + 1} / {people.length} · TANİŞMA ROTAN</small>
      <div className="ls-route-initials" aria-hidden="true">{person.name.split(" ").map(n => n[0]).slice(0,2).join("")}</div>
      <h2>{person.name}</h2><p>{person.jobTitle || person.offers.join(" · ")}</p>
      <p className="ls-route-reason">{networkRouteReason(self, person)}</p>
      <blockquote>{person.intro}</blockquote>
      <div><small>PAYLAŞABİLECEKLERİ</small><p>{person.offersDetail || person.offers.join(" · ")}</p></div>
      <div><small>ARADIĞI BAĞLANTI</small><p>{person.needs}</p></div>
      <button className="ls-primary" onClick={() => onSelect(person)}>Profili incele ve tanış <ArrowRight size={16} /></button>
    </article> : <p className="ls-panel">Katılımcılar geldikçe önerilerin burada görünecek.</p>}
    {people.length > 1 && <div className="ls-route-controls">
      <button className="ls-secondary" disabled={index === 0} onClick={() => setStep(index - 1)}>Önceki</button>
      <button className="ls-secondary" disabled={index === people.length - 1} onClick={() => setStep(index + 1)}>Sonraki kişi <ArrowRight size={16} /></button>
    </div>}
  </section>;
}
