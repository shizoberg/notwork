import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { LooseItems, sticker } from "@/components/LooseItems";

const start = [
  sticker("kedi", 27, 23, 25, -8),
  sticker("kalp", 17, 79, 22, 9),
  sticker("feedback", 25, 78, 74, 6),
  sticker("koltuk", 23, 22, 75, 5),
  sticker("kahve", 20, 51, 16, -4),
  sticker("agac", 23, 50, 82, -6),
  sticker("ip", 11, 92, 48, 14),
];

/** Decorate a laptop lid with the stickers from the pack. */
export function StickerBoard() {
  const [items, setItems] = useState(start);
  return (
    <section className="sb">
      <div className="ev-in">
        <div className="sb-head">
          <h2>laptopunu süsle</h2>
          <p>Sticker&apos;ları sürükle, dokunup döndür.</p>
          <button type="button" onClick={() => setItems(start)}>
            <RotateCcw size={18} aria-hidden="true" /> Baştan
          </button>
        </div>
        <div className="sb-laptop">
          <LooseItems items={items} onItems={setItems} className="sb-lid">
            <span aria-hidden="true">notwork</span>
          </LooseItems>
        </div>
      </div>
    </section>
  );
}
