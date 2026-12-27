export type DeckId = "sahne" | "fast" | "kulis" | "nodes" | "sponsor";

/** Every presentation, in the order of /sunumlar. `id` is empty for the general one at /sunum. */
export const deckList: { id: DeckId | ""; name: string; who: string; description: string }[] = [
  {
    id: "",
    name: "notwork",
    who: "Bizi ilk kez duyan herkese",
    description: "notwork gecelerini, uygulamayı ve vizyonumuzu tek sunumda tanı.",
  },
  {
    id: "sahne",
    name: "sahne",
    who: "Sahneye çıkacak konuşmacılara",
    description:
      "notwork sahne konuşmacıları için: ne anlatılır, 10 dakika nasıl bölünür, o akşam ne olur?",
  },
  {
    id: "fast",
    name: "fast",
    who: "Katılımcılara ve mekanlara",
    description: "notwork fast: beş kişilik masalar, gerçek dertler ve her turda yeni insanlar.",
  },
  {
    id: "kulis",
    name: "kulis",
    who: "Katılımcılara ve uzman konuklara",
    description: "notwork kulis: işte yaşananı isimsiz yaz, sahnede uzmanla birlikte konuşalım.",
  },
  {
    id: "nodes",
    name: "nodes",
    who: "Etkinlik düzenleyenlere",
    description:
      "Nodes, etkinliğindeki insanları tanıştıran yazılım: kodla katılım, Match, Five ve canlı sorular.",
  },
  {
    id: "sponsor",
    name: "sponsor",
    who: "Markalara",
    description:
      "Markan notwork gecesinde nerede durur, uygulamada nasıl görünür, gece nasıl videoya döner?",
  },
];
export const deckPath = (id: string) => (id ? `/sunum/${id}` : "/sunum");
