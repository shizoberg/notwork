import { useState } from "react";
import { UserRound, Radio, Layers, Network, Route as RouteIcon } from "lucide-react";
import { createFileRoute } from "@tanstack/react-router";
import { NetworkRouteScreen } from "@/components/launch-space/NetworkRouteScreen";
import { rankNetworkRoute } from "@/lib/network-route";
import "@/launch-space.css";

const self = { id: "self", name: "Sen", isSelf: true, intro: "Yeni fikirler üzerinde birlikte üretmek istiyorum.", jobTitle: "Girişimci", offers: ["ürün", "tasarım"], offersDetail: "Ürün tasarımı ve kullanıcı araştırması", needs: "Yazılım, pazarlama ve yatırım desteği" };
const candidates = [
  { id: "ece", name: "Ece Yılmaz", photoUrl: "/brand/route-demo-ece.jpg", intro: "Fikirleri çalışan dijital ürünlere dönüştürüyorum.", jobTitle: "Yazılım geliştirici", offers: ["yazılım"], offersDetail: "Web uygulamaları, prototip geliştirme ve yazılım", needs: "Ürün tasarımı ve kullanıcı araştırması" },
  { id: "deniz", name: "Deniz Arslan", photoUrl: "/brand/route-demo-deniz.jpg", intro: "İyi fikirlerin doğru insanlara ulaşmasına yardımcı oluyorum.", jobTitle: "Pazarlama uzmanı", offers: ["pazarlama"], offersDetail: "Pazarlama stratejisi ve ilk müşterilere ulaşma", needs: "Ürün ekipleriyle birlikte üretmek" },
  { id: "mert", name: "Mert Kaya", photoUrl: "/brand/route-demo-mert.jpg", intro: "Erken aşama girişimlerin büyüme planlarıyla ilgileniyorum.", jobTitle: "Girişim danışmanı", offers: ["yatırım"], offersDetail: "Yatırım hazırlığı, iş modeli ve sunum geri bildirimi", needs: "Yeni ürün fikirleri ve girişimci ekipler" },
];
const people = rankNetworkRoute([self, ...candidates], 3);
export const Route = createFileRoute("/19-aralik-rota-demo")({
  head: () => ({ meta: [{ title: "Rota · örnek deneyim" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: RouteDemoPage,
});
function RouteDemoPage() {
 const [unread, setUnread] = useState(1);
 const [revision, setRevision] = useState(0);
 return <div className="launch-space ls-route-demo-page"><main className="ls-main">
    <NetworkRouteScreen key={revision} people={people} self={self} demo onChatOpen={() => setUnread(0)}
      onBack={() => { window.location.href = "/19-aralik-event"; }}
      onSelect={person => { document.getElementById("demo-detail")!.textContent = `${person.name} · Bu bir örnek profil. Gerçek etkinlikte bu adımda profili inceleyip tanışma isteği gönderebilirsin.`; }} />
    <p id="demo-detail" role="status" className="ls-caption" />
  </main><nav className="ls-nav" style={{ gridTemplateColumns: "repeat(5,minmax(0,1fr))" }} aria-label="Etkinlik uygulamaları">
    {[{id:"home",label:"My Space",icon:UserRound},{id:"poll",label:"Wordcloud",icon:Radio},{id:"match",label:"Match",icon:Network},{id:"five",label:"Five",icon:Layers},{id:"route",label:"Rota",icon:RouteIcon}].map(({id,label,icon:Icon}) => <button key={id} data-app={id} aria-current={id === "route" ? "page" : undefined} onClick={() => { if (id === "route") setRevision(value => value + 1); else window.location.href="/19-aralik-event"; }}><Icon size={19} /><span>{label}</span>{id === "route" && unread > 0 && <span className="ls-unread ls-nav-unread">{unread}</span>}</button>)}
  </nav></div>;
}
