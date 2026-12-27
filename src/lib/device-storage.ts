// Browsers can refuse localStorage (blocked cookies, some private modes, a full disk).
// Values it refuses are kept until the page closes, so sign-up and sign-in still work.
const kept = new Map<string, string>();

export const deviceStorage = {
  getItem(key: string): string | null {
    const value = kept.get(key);
    if (value !== undefined) return value;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key: string, value: string) {
    try {
      window.localStorage.setItem(key, value);
      kept.delete(key);
    } catch {
      kept.set(key, value);
    }
  },
  removeItem(key: string) {
    kept.delete(key);
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Nothing was stored there.
    }
  },
};
