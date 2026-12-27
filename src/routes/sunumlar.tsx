import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Copy } from "lucide-react";
import { useState } from "react";
import "@/components/Deck.css";
import { SiteFooter, SiteNav } from "@/components/SiteNav";
import { deckList, deckPath } from "@/lib/deck-list";
import { createSeo } from "@/lib/seo";

export const Route = createFileRoute("/sunumlar")({
  head: () =>
    createSeo({
      title: "notwork sunumları",
      description:
        "Konuşmacılar, katılımcılar, etkinlik düzenleyenler ve markalar için notwork sunumları.",
      path: "/sunumlar",
    }),
  component: DeckIndex,
});

function DeckIndex() {
  const [copied, setCopied] = useState("");
  const copy = async (path: string) => {
    try {
      await navigator.clipboard.writeText(`https://notwork.me${path}`);
      setCopied(path);
    } catch {
      setCopied("");
    }
  };
  return (
    <div className="min-h-screen">
      <SiteNav />
      <main className="home sn-index">
        <div className="ev-in">
          <h1>sunumlar</h1>
          <p>Kime anlatacaksan onu seç, bağlantısını gönder.</p>
          <ul>
            {deckList.map((deck) => {
              const path = deckPath(deck.id);
              return (
                <li key={path} data-deck={deck.id || "genel"}>
                  <a href={path}>
                    <h2>{deck.name}</h2>
                    <p>{deck.who}</p>
                    <ArrowRight size={26} aria-hidden="true" />
                  </a>
                  <button type="button" onClick={() => copy(path)}>
                    {copied === path ? (
                      <Check size={18} aria-hidden="true" />
                    ) : (
                      <Copy size={18} aria-hidden="true" />
                    )}
                    {copied === path ? "Kopyalandı" : "Bağlantıyı kopyala"}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
