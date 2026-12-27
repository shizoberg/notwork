import { useSyncExternalStore } from "react";
import { merch, type MerchProduct } from "@/lib/merch";

export type CartLine = { id: string; size?: string; count: number };

const key = "notwork-merch-cart-v1";
const empty: CartLine[] = [];
let lines: CartLine[] | undefined;
const listeners = new Set<() => void>();

/** Stored carts can be old or edited by hand, so only known products and sizes are kept. */
function read(): CartLine[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(key) ?? "[]");
    if (!Array.isArray(stored)) return empty;
    return stored.flatMap((line: Partial<CartLine> | null) => {
      const product = merch.find((item) => item.id === line?.id);
      const count = Math.floor(Number(line?.count));
      if (!product || !(count > 0)) return [];
      if (product.sizes ? !product.sizes.includes(line?.size ?? "") : line?.size) return [];
      return [{ id: product.id, size: line?.size, count: Math.min(count, 9) }];
    });
  } catch {
    return empty;
  }
}

function save(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(key, JSON.stringify(next));
  } catch {
    // Without storage the cart lasts until the page closes.
  }
  listeners.forEach((listener) => listener());
}

const current = () => (lines ??= read());
const same = (line: CartLine, id: string, size?: string) => line.id === id && line.size === size;

export const productOf = (line: CartLine) =>
  merch.find((item) => item.id === line.id) as MerchProduct;

export function setCartCount(id: string, size: string | undefined, count: number) {
  const rest = current();
  if (count < 1) return save(rest.filter((line) => !same(line, id, size)));
  const capped = Math.min(count, 9);
  save(
    rest.some((line) => same(line, id, size))
      ? rest.map((line) => (same(line, id, size) ? { ...line, count: capped } : line))
      : [...rest, { id, size, count: capped }],
  );
}

export function addToCart(id: string, size?: string, count = 1) {
  const line = current().find((item) => same(item, id, size));
  setCartCount(id, size, (line?.count ?? 0) + count);
}

function subscribe(listener: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key !== key) return;
    lines = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The visitor's cart, kept in this browser and shared between open tabs. */
export const useCart = () => useSyncExternalStore(subscribe, current, () => empty);
