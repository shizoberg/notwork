import { LaunchAvatar } from "./LaunchAvatar";
import { useEffect, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
type Message = { id: string; from: string; text: string; at: string };
export function RouteDirectChat({ event, datasetId, token, person, onBack, demo = false }: {
  event?: string; datasetId?: string; token?: string; person: { id: string; name: string; photoUrl?: string };
  onBack: () => void; demo?: boolean;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selfId, setSelfId] = useState("demo-self");
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [requestId, setRequestId] = useState<string>();
  async function request(message?: string, clientMessageId?: string) {
    const response = await fetch("/api/event-products/network", { method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ event, datasetId, accessToken: token, targetId: person.id,
        action: "routeChat", markRead: document.visibilityState === "visible", message, clientMessageId }) });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  }
  useEffect(() => {
    if (demo) {
      setMessages([{ id: "welcome", from: person.id, text: "Selam! Girişteki masanın yanında buluşalım mı?", at: new Date().toISOString() }]);
      return;
    }
    let active = true;
    const refresh = () => {
      if (document.hidden) return;
      void request().then(data => { if (active) { setMessages(data.messages); setSelfId(data.selfId); setError(""); } })
        .catch(() => { if (active) setError("Mesajlar alınamadı. Yeniden deniyoruz."); });
    };
    refresh();
    const timer = setInterval(refresh, 5000);
    return () => { active = false; clearInterval(timer); };
  }, [event, datasetId, token, person.id, demo]);
  async function send() {
    if (!text.trim() || busy) return;
    setBusy(true); setError("");
    const id = requestId || crypto.randomUUID();
    setRequestId(id);
    try {
      if (demo) setMessages(rows => [...rows, { id, from: selfId, text: text.trim(), at: new Date().toISOString() }]);
      else { const data = await request(text.trim(), id); setMessages(data.messages); setSelfId(data.selfId); }
      setText(""); setRequestId(undefined);
    } catch { setError("Mesaj gönderilemedi. Tekrar gönderebilirsin."); }
    finally { setBusy(false); }
  }
  return <section className="ls-direct-chat">
    <button className="ls-secondary ls-route-back" onClick={onBack}><ArrowLeft size={16} /> Sohbeti kapat</button>
    {demo && <small className="ls-route-demo">Örnek sohbet · gerçek mesaj gönderilmez</small>}
    {event && token ? <LaunchAvatar event={event} datasetId={datasetId} token={token} id={person.id} name={person.name} /> : demo && <img className="ls-direct-photo" src={person.photoUrl || "/brand/route-demo-ece.jpg"} alt={person.name} />}
    <h2>{person.name}</h2><p>İkinize özel sohbet · nerede buluşacağınızı paylaşın.</p>
    <div className="ls-direct-messages" aria-live="polite">
      {!messages.length && <p>İlk selamı gönder. Buluşma yerini ve seni nasıl tanıyacağını yazabilirsin.</p>}
      {messages.map(row => <div key={row.id} className={row.from === selfId ? "ls-direct-bubble is-own" : "ls-direct-bubble"}><p>{row.text}</p><time>{new Date(row.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</time></div>)}
    </div>
    {error && <p role="alert">{error}</p>}
    <div className="meet-places">{["Girişte","Sahnenin yanında","Fuayede"].map(place=><button key={place} disabled={busy} type="button" onClick={()=>{setText(old=>[old.trim(),place+" buluşalım mı?"].filter(Boolean).join(" ").slice(0,1000));setRequestId(undefined)}}>{place}</button>)}</div>
    <form onSubmit={e => { e.preventDefault(); void send(); }}><label className="sr-only" htmlFor="route-message">Mesajın</label><textarea disabled={busy} id="route-message" maxLength={1000} rows={2} placeholder="Nerede buluşalım?" value={text} onChange={e => { setText(e.target.value); setRequestId(undefined); }} /><button className="ls-primary" disabled={busy || !text.trim()} aria-label="Mesajı gönder"><Send size={20} /></button></form>
  </section>;
}
