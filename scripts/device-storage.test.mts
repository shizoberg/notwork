import assert from "node:assert/strict";
import test from "node:test";
import { deviceStorage } from "../src/lib/device-storage.ts";

test("a value survives in the page when the browser refuses storage", () => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      get localStorage() {
        throw new DOMException("denied", "SecurityError");
      },
    },
  });
  assert.equal(deviceStorage.getItem("token"), null);
  deviceStorage.setItem("token", "a");
  assert.equal(deviceStorage.getItem("token"), "a");
  deviceStorage.removeItem("token");
  assert.equal(deviceStorage.getItem("token"), null);
});

test("a full storage never brings an older value back", () => {
  const stored = new Map([["token", "old"]]);
  let full = true;
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => {
          if (full) throw new DOMException("full", "QuotaExceededError");
          stored.set(key, value);
        },
        removeItem: (key: string) => stored.delete(key),
      },
    },
  });
  deviceStorage.setItem("token", "new");
  assert.equal(deviceStorage.getItem("token"), "new");
  full = false;
  deviceStorage.setItem("token", "newer");
  assert.equal(stored.get("token"), "newer");
  assert.equal(deviceStorage.getItem("token"), "newer");
});
