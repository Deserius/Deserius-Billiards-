// Storage seam.
//
// Everything the app persists goes through a KeyValueStore. Today that is the
// browser's localStorage; when accounts and cloud saves arrive, a store backed
// by the account API can be dropped in without touching a single component.

export interface KeyValueStore {
  readonly kind: "local" | "session" | "memory" | "remote";
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}

function guarded(action: () => void) {
  try {
    action();
  } catch {
    // Private mode, a full quota or a blocked origin: play carries on without
    // persistence rather than crashing the club.
  }
}

export const memoryStore: KeyValueStore = (() => {
  const map = new Map<string, string>();
  return {
    kind: "memory" as const,
    get: (key) => map.get(key) ?? null,
    set: (key, value) => void map.set(key, value),
    remove: (key) => void map.delete(key),
  };
})();

export function browserStore(kind: "local" | "session" = "local"): KeyValueStore {
  let backing: Storage | null = null;
  try {
    backing = kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    backing = null;
  }
  if (!backing) return memoryStore;
  return {
    kind,
    get(key) {
      try {
        return backing!.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      guarded(() => backing!.setItem(key, value));
    },
    remove(key) {
      guarded(() => backing!.removeItem(key));
    },
  };
}

/** The store the running app writes to. Swap this for a remote store later. */
export const appStore: KeyValueStore = browserStore("local");

export function readJson<T>(store: KeyValueStore, key: string): T | null {
  const raw = store.get(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function writeJson(store: KeyValueStore, key: string, value: unknown) {
  store.set(key, JSON.stringify(value));
}
