import "@/launch-space.css";
import { RouteDirectChat } from "./RouteDirectChat";
import { LaunchAvatar } from "./LaunchAvatar";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Route, MessageCircle } from "lucide-react";
import { networkRouteReason } from "@/lib/network-route";

export type RoutePerson = {
  id: string; name: string; intro: string; jobTitle?: string;
  offers: string[]; offersDetail: string; needs: string; isSelf?: boolean; photoUrl?: string;
};
export function NetworkRouteScreen({ people, self, onBack, demo = false, event, datasetId, token, onChatOpen }: {
  people: RoutePerson[]; self?: RoutePerson; onSelect: (person: RoutePerson) => void;
  onBack: () => void; demo?: boolean; event?: string; datasetId?: string; token?: string; onChatOpen?: () => void;
}) {
  const [step, setStep] = useState(0);
  const [chatPerson, setChatPerson] = useState<RoutePerson | null>(null);
  const [inbox, setInbox] = useState<{ id: string; name: string; unread: number }[]>([]);
  useEffect(() => {
    if (demo || !token) return;
    let active = true;
    const refresh = async () => {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/event-products/network", { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ event, datasetId, accessToken: token, action: "routeInbox" }) });
        if (response.ok) { const data = await response.json(); if (active) setInbox(data.threads); }
      } catch { /* Retry on the next poll. */ }
    };
    void refresh(); const timer = setInterval(refresh, 8000);
    return () => { active = false; clearInterval(timer); };
  }, [event, datasetId, token, demo, chatPerson?.id]);


  useEffect(() => {
    if (chatPerson) document.querySelector(".ls-route-screen .ls-direct-chat")?.scrollIntoView({block:"start"});
  }, [chatPerson?.id]);
  const index = Math.min(step, Math.max(0, people.length - 1));
  const person = people[index];
  return <section className="ls-route-screen">
    <button className="ls-secondary ls-route-back" onClick={onBack}><ArrowLeft size={16} /> My Space</button>
    {demo && <small className="ls-route-demo">Örnek veriler · gerçek katılımcılar değil</small>}
    <div className="ls-route-screen-heading"><Route size={26} /><h1>Rota</h1></div>
    <p>Bir kişi seç, mesaj yaz ve buluşma yerini paylaş.</p>
    {inbox.length > 0 && <div className="ls-route-inbox"><h2>Sohbetlerin</h2>{inbox.map(thread => <button className="ls-secondary" key={thread.id} onClick={() => {onChatOpen?.(); setChatPerson(people.find(p => p.id === thread.id) || { ...thread, intro: "", offers: [], offersDetail: "", needs: "" });}}>{thread.name}{thread.unread > 0 && <span className="ls-unread">{thread.unread}</span>}<MessageCircle size={16} /></button>)}</div>}
    <div className="ls-route-progress" aria-label="Tanışma adımları">
      {people.map((p, i) => <button key={p.id} aria-label={`${i + 1}. kişi: ${p.name}`} aria-current={index === i ? "step" : undefined} onClick={() => {setChatPerson(null);setStep(i)}}>{i + 1}{i < people.length - 1 && <ArrowRight className="ls-route-connector" size={15} />}</button>)}
    </div>
    {chatPerson ? <RouteDirectChat key={chatPerson.id} person={chatPerson} event={event} datasetId={datasetId} token={token} demo={demo} onBack={() => setChatPerson(null)} /> : person ? <article className="ls-route-person">
      <small>{index + 1} / {people.length} · TANIŞMA ROTAN</small>
      {event && token ? <LaunchAvatar event={event} datasetId={datasetId} token={token} id={person.id} name={person.name} className="ls-route-initials" /> : <div className="ls-route-initials">{demo ? <img src={person.photoUrl || "/brand/route-demo-ece.jpg"} alt="Örnek profil fotoğrafı" /> : person.name.split(" ").map(n => n[0]).slice(0,2).join("")}</div>}
      <h2>{person.name}</h2><p>{person.jobTitle || person.offers.join(" · ")}</p>
      <p className="ls-route-reason">{networkRouteReason(self, person)}</p>
      <blockquote>{person.intro}</blockquote>
      <div><small>PAYLAŞABİLECEKLERİ</small><p>{person.offersDetail || person.offers.join(" · ")}</p></div>
      <div><small>ARADIĞI BAĞLANTI</small><p>{person.needs}</p></div>
      <button className="ls-primary ls-route-chat-cta" onClick={() => { setChatPerson(person); onChatOpen?.(); }}><MessageCircle size={16} /> Sohbet et ve buluş</button>
    </article> : <p className="ls-panel">Katılımcılar geldikçe önerilerin burada görünecek.</p>}
    {!chatPerson && people.length > 1 && <div className="ls-route-controls">
      <button className="ls-secondary" disabled={index === 0} onClick={() => setStep(index - 1)}>Önceki</button>
      <button className="ls-secondary" disabled={index === people.length - 1} onClick={() => setStep(index + 1)}>Sonraki kişi <ArrowRight size={16} /></button>
    </div>}
  </section>;
}
