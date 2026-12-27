import { createFileRoute, notFound } from "@tanstack/react-router";
import { decks } from "@/components/Decks";
import { deckList, deckPath, type DeckId } from "@/lib/deck-list";
import { createSeo } from "@/lib/seo";

const find = (id: string) => deckList.find((deck) => deck.id && deck.id === id);

export const Route = createFileRoute("/sunum_/$deck")({
  loader: ({ params }) => {
    if (!find(params.deck)) throw notFound();
  },
  head: ({ params }) => {
    const deck = find(params.deck);
    return deck
      ? createSeo({
          title: `${deck.name === "nodes" ? "Nodes" : `notwork ${deck.name}`} sunumu`,
          description: deck.description,
          path: deckPath(deck.id),
        })
      : {};
  },
  component: DeckPage,
});

function DeckPage() {
  const id = Route.useParams().deck as DeckId;
  const Deck = decks[id];
  return <Deck key={id} />;
}
