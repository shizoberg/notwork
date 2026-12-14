import { createFileRoute } from "@tanstack/react-router";
import { NetworkRouteScreen } from "@/components/launch-space/NetworkRouteScreen";
import { rankNetworkRoute } from "@/lib/network-route";
import "@/launch-space.css";

const self = { id: "self", name: "Sen", isSelf: true, intro: "Yeni fikirler üzerinde birlikte üretmek istiyorum.", jobTitle: "Girişimci", offers: ["ürün", "tasarım"], offersDetail: "Ürün tasarımı ve kullanıcı araştırması", needs: "Yazılım, pazarlama ve yatırım desteği" };
const candidates = [
  { id: "ece", name: "Ece Yılmaz", intro: "Fikirleri çalışan dijital ürünlere dönüştürüyorum.", jobTitle: "Yazılım geliştirici", offers: ["yazılım"], offersDetail: "Web uygulamaları, prototip geliştirme ve yazılım", needs: "Ürün tasarımı ve kullanıcı araştırması" },
  { id: "deniz", name: "Deniz Arslan", intro: "İyi fikirlerin doğru insanlara ulaşmasına yardımcı oluyorum.", jobTitle: "Pazarlama uzmanı", offers: ["pazarlama"], offersDetail: "Pazarlama stratejisi ve ilk müşterilere ulaşma", needs: "Ürün ekipleriyle birlikte üretmek" },
  { id: "mert", name: "Mert Kaya", intro: "Erken aşama girişimlerin büyüme planlarıyla ilgileniyorum.", jobTitle: "Girişim danışmanı", offers: ["yatırım"], offersDetail: "Yatırım hazırlığı, iş modeli ve sunum geri bildirimi", needs: "Yeni ürün fikirleri ve girişimci ekipler" },
];
const people = rankNetworkRoute([self, ...candidates], 3);
export const Route = createFileRoute("/19-aralik-rota-demo")({
  head: () => ({ meta: [{ title: "Rota · örnek deneyim" }, { name: "robots", content: "noindex,nofollow" }] }),
  component: () => <div className="launch-space"><main className="ls-main">
    <NetworkRouteScreen people={people} self={self} demo
      onBack={() => { window.location.href = "/19-aralik-event"; }}
      onSelect={person => { document.getElementById("demo-detail")!.textContent = `${person.name} · Bu bir örnek profil. Gerçek etkinlikte bu adımda profili inceleyip tanışma isteği gönderebilirsin.`; }} />
    <p id="demo-detail" role="status" className="ls-caption" />
  </main></div>,
});
