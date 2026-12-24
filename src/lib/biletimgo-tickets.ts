const lira = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 });
export const formatLira = (amount: number) => `${lira.format(amount)} TL`;

/** One duo ticket admits two people. Compare it only with two current singles. */
export function biletimgoTickets({
  slug,
  single,
  duo,
  soloNote = "",
}: {
  slug: string;
  single: { price: number; id: number };
  duo: { price: number; id: number };
  soloNote?: string;
}) {
  const detail = (id: number) => `https://www.biletimgo.com/bilet-detay-${slug}-${id}`;
  const savings = 2 * single.price - duo.price;
  return [
    {
      id: "single",
      name: "Tek kişilik",
      note: soloNote,
      price: single.price,
      checkoutUrl: detail(single.id),
    },
    {
      id: "duo",
      name: "İki kişilik",
      note: "Çift kişilik bilet",
      price: duo.price,
      regularPrice: savings > 0 ? 2 * single.price : undefined,
      badge: savings > 0 ? `${formatLira(savings)} indirimli` : undefined,
      checkoutUrl: detail(duo.id),
    },
  ];
}
