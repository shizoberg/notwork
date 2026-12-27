import {
  useRef,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

/** x and y are the item's centre and width its size, all in percent of the surface. */
export type LooseItem = {
  id: string;
  name: string;
  src: string;
  width: number;
  x: number;
  y: number;
  turn: number;
};

const stickerNames = {
  kedi: "Kedi",
  kalp: "Kırık kalp",
  feedback: "Feedback",
  koltuk: "Koltuktaki kediler",
  kahve: "Kahveler",
  agac: "Ağaçtaki balık",
  ip: "Karabina",
};

/** A sticker cut out of the real sticker sheet. */
export const sticker = (
  id: keyof typeof stickerNames,
  width: number,
  x: number,
  y: number,
  turn: number,
): LooseItem => ({
  id,
  name: `${stickerNames[id]} sticker'ı`,
  src: `/merch/stickers/${id}.webp`,
  width,
  x,
  y,
  turn,
});

const steps: Record<string, [number, number]> = {
  ArrowLeft: [-24, 0],
  ArrowRight: [24, 0],
  ArrowUp: [0, -24],
  ArrowDown: [0, 24],
};

/** Things lying on a surface: drag to move, tap to turn, arrow keys and Enter do the same.
    They stay inside the surface. */
export function LooseItems({
  items,
  onItems,
  className,
  children,
}: {
  items: LooseItem[];
  /** The last item lies on top. */
  onItems: (change: (items: LooseItem[]) => LooseItem[]) => void;
  className: string;
  children?: ReactNode;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const grip = useRef<{ dx: number; dy: number; x: number; y: number; moved: boolean } | null>(
    null,
  );
  const dragged = useRef(false);

  const change = (id: string, next: (item: LooseItem) => Partial<LooseItem>) =>
    onItems((all) => all.map((item) => (item.id === id ? { ...item, ...next(item) } : item)));
  const lift = (id: string) =>
    onItems((all) => [
      ...all.filter((item) => item.id !== id),
      ...all.filter((item) => item.id === id),
    ]);

  const centreOf = (item: LooseItem) => {
    const box = surface.current!.getBoundingClientRect();
    return { x: box.left + (item.x / 100) * box.width, y: box.top + (item.y / 100) * box.height };
  };
  const moveTo = (id: string, x: number, y: number) => {
    const box = surface.current!.getBoundingClientRect();
    const inside = (value: number, from: number, to: number) =>
      Math.min(to - 22, Math.max(from + 22, value));
    change(id, () => ({
      x: ((inside(x, box.left, box.right) - box.left) / box.width) * 100,
      y: ((inside(y, box.top, box.bottom) - box.top) / box.height) * 100,
    }));
  };

  const onKey = (event: KeyboardEvent, item: LooseItem) => {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const at = centreOf(item);
    moveTo(item.id, at.x + step[0], at.y + step[1]);
  };
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    dragged.current = grip.current?.moved ?? false;
    grip.current = null;
    delete event.currentTarget.dataset.held;
  };

  return (
    <div ref={surface} className={`li-surface ${className}`}>
      {children}
      {/* A fixed order keeps the held element in place; the pile order is the z-index. */}
      {[...items]
        .sort((first, second) => first.id.localeCompare(second.id))
        .map((item) => (
          <button
            key={item.id}
            type="button"
            className="li"
            aria-label={`${item.name}. Ok tuşlarıyla taşı, Enter ile döndür.`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: `${item.width}%`,
              zIndex: items.indexOf(item) + 1,
              rotate: `${item.turn}deg`,
            }}
            onKeyDown={(event) => onKey(event, item)}
            onClick={(event: MouseEvent) => {
              // The browser also reports a click at the end of a drag.
              if (event.detail === 0 || !dragged.current)
                change(item.id, ({ turn }) => ({ turn: turn + 15 }));
              dragged.current = false;
            }}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              event.currentTarget.dataset.held = "";
              const at = centreOf(item);
              grip.current = {
                dx: at.x - event.clientX,
                dy: at.y - event.clientY,
                x: event.clientX,
                y: event.clientY,
                moved: false,
              };
              lift(item.id);
            }}
            onPointerMove={(event) => {
              const held = grip.current;
              if (!held) return;
              if (Math.hypot(event.clientX - held.x, event.clientY - held.y) > 5) held.moved = true;
              if (held.moved) moveTo(item.id, event.clientX + held.dx, event.clientY + held.dy);
            }}
            onPointerUp={release}
            onPointerCancel={release}
          >
            <img src={item.src} alt="" draggable={false} />
          </button>
        ))}
    </div>
  );
}
