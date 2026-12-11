// Profile persistence seam.
//
// The app never touches localStorage for profiles. It asks a repository, which
// today is a local implementation over the storage adapter. When accounts are
// real, `remoteProfileRepository` is the only object that changes: it holds the
// same interface, so the rest of the club keeps working while profiles sync.

import {
  sanitizeProfile,
  INITIAL_PROFILE,
  LEGACY_STORAGE_KEY,
  PROFILE_STORAGE_KEY,
} from "../arena";
import type { Profile } from "../arena";
import { appStore, readJson, writeJson } from "./storage";
import type { KeyValueStore } from "./storage";

export interface ProfileRepository {
  readonly kind: "local" | "remote";
  /** Whether anything can be persisted at all (private mode, blocked storage). */
  readonly persistent: boolean;
  load(): Profile;
  save(profile: Profile): void;
  reset(): void;
}

export class LocalProfileRepository implements ProfileRepository {
  readonly kind = "local" as const;
  readonly persistent: boolean;

  constructor(private store: KeyValueStore = appStore) {
    this.persistent = store.kind !== "memory";
  }

  load(): Profile {
    const current = readJson<unknown>(this.store, PROFILE_STORAGE_KEY);
    if (current) return sanitizeProfile(current);
    // First run after an update: lift the v1 profile across and re-key it.
    const legacy = readJson<unknown>(this.store, LEGACY_STORAGE_KEY);
    const profile = sanitizeProfile(legacy ?? INITIAL_PROFILE);
    writeJson(this.store, PROFILE_STORAGE_KEY, profile);
    return profile;
  }

  save(profile: Profile) {
    writeJson(this.store, PROFILE_STORAGE_KEY, profile);
  }

  reset() {
    this.store.remove(PROFILE_STORAGE_KEY);
    this.store.remove(LEGACY_STORAGE_KEY);
  }
}

/**
 * Placeholder for hosted accounts. Kept in the build on purpose: it documents
 * the contract the network layer must satisfy, and lets the app be pointed at
 * a sync service by swapping one export.
 */
export class RemoteProfileRepository implements ProfileRepository {
  readonly kind = "remote" as const;
  readonly persistent = false;
  private fallback = new LocalProfileRepository();

  constructor(private endpoint = "/api/profile") {}

  async fetch(): Promise<Profile> {
    const response = await fetch(this.endpoint, { credentials: "include" });
    if (!response.ok) throw new Error(`Profile request failed (${response.status})`);
    return sanitizeProfile(await response.json());
  }

  load(): Profile {
    return this.fallback.load();
  }

  save(profile: Profile) {
    this.fallback.save(profile);
    void fetch(this.endpoint, {
      method: "PUT",
      credentials: "include",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(profile),
    }).catch(() => {
      /* Offline: the local copy stands in until the next sync. */
    });
  }

  reset() {
    this.fallback.reset();
  }
}

export const profileRepository: ProfileRepository = new LocalProfileRepository();
