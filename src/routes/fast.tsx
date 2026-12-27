import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { fastStory, NightStory, StoryLink } from "@/components/NightStory";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { createSeo } from "@/lib/seo";
import { splitSiteEvents } from "@/lib/site-events";

export const Route = createFileRoute("/fast")({
  head: () =>
    createSeo({
      title: "notwork fast | Beş kişilik masalarda networking",
      description:
        "Derdini yaz, masan çözüm arasın. notwork fast gecesinde beş kişilik masalarda her tur yeni insanlarla tanışırsın.",
      path: "/fast",
      keywords: ["notwork fast", "hızlı networking", "İzmir networking etkinliği"],
    }),
  component: FastPage,
});

function FastPage() {
  const next = splitSiteEvents().upcoming.find(
    (event) => event.title === "notwork fast" && event.href,
  );
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home">
        <section className="kt-top">
          <div className="ev-in">
            <div>
              <h1>notwork fast</h1>
              <p>Derdini yaz, masan çözüm arasın. Her turda yeni insanlarla tanış.</p>
              <StoryLink />
              <Link to={next?.href ?? "/etkinlikler"} className="kt-next">
                {next ? "Bilet al" : "Yaklaşan etkinlikleri gör"}
                <ArrowRight size={20} aria-hidden="true" />
              </Link>
            </div>
            <img
              src="/gece/fast.jpg"
              width={1080}
              height={1350}
              fetchPriority="high"
              alt="Çizim: Bir katılımcı telefonuna derdini yazıyor, masadaki dört kişi çözüm arıyor, ekranda derdini söyle, masa çözsün yazıyor"
            />
          </div>
        </section>
        <NightStory {...fastStory} />
      </main>
      <SiteFooter />
    </div>
  );
}
