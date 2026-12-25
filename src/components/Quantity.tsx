import { Minus, Plus } from "lucide-react";

/** One to nine pieces. */
export function Quantity({
  of,
  count,
  onCount,
}: {
  of: string;
  count: number;
  onCount: (count: number) => void;
}) {
  return (
    <span className="qt" role="group" aria-label={`${of}: adet`}>
      <button
        type="button"
        aria-label="Bir azalt"
        disabled={count <= 1}
        onClick={() => onCount(count - 1)}
      >
        <Minus size={17} aria-hidden="true" />
      </button>
      <b aria-live="polite">{count}</b>
      <button
        type="button"
        aria-label="Bir artır"
        disabled={count >= 9}
        onClick={() => onCount(count + 1)}
      >
        <Plus size={17} aria-hidden="true" />
      </button>
    </span>
  );
}
