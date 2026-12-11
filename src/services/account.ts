// Accounts.
//
// A local account is all that is needed to play: a name, a badge and an
// optional photograph. The shape is deliberately server-shaped (stable id,
// created-at, motto) so an account service can hand back the same object later
// without any component learning a new type.

import type { Account, Profile } from "../arena";
import { DEFAULT_AVATAR } from "../avatars";

export const NAME_MAX = 18;
export const MOTTO_MAX = 40;

export function newAccountId() {
  const c = globalThis.crypto as Crypto | undefined;
  if (c && typeof c.randomUUID === "function") return c.randomUUID();
  return `local-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function cleanName(raw: string) {
  return raw.replace(/\s+/g, " ").trimStart().slice(0, NAME_MAX);
}

export function nameError(raw: string): string | null {
  const name = raw.trim();
  if (name.length < 2) return "Give your player at least two characters.";
  if (name.length > NAME_MAX) return `Keep it under ${NAME_MAX} characters.`;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .'-]*$/u.test(name))
    return "Letters, numbers, spaces, dots, dashes and apostrophes only.";
  return null;
}

export function createAccount(input: {
  name: string;
  avatarId?: string;
  photo?: string | null;
  motto?: string;
}): Account {
  return {
    id: newAccountId(),
    name: input.name.trim().slice(0, NAME_MAX),
    avatarId: input.avatarId || DEFAULT_AVATAR,
    photo: input.photo ?? null,
    createdAt: Date.now(),
    motto: (input.motto ?? "").trim().slice(0, MOTTO_MAX),
  };
}

export function withAccount(profile: Profile, account: Account): Profile {
  return { ...profile, account };
}

/**
 * Reads an uploaded image, centre-crops it square and re-encodes it at 320px so
 * a photo costs tens of kilobytes of storage rather than megabytes.
 */
export function readProfilePhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("That file is not an image."));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("That image is larger than 12 MB."));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      const side = 320;
      const scale = Math.max(side / image.width, side / image.height);
      const w = image.width * scale;
      const h = image.height * scale;
      const canvas = document.createElement("canvas");
      canvas.width = side;
      canvas.height = side;
      const g = canvas.getContext("2d");
      if (!g) {
        reject(new Error("This browser could not read that image."));
        return;
      }
      g.drawImage(image, (side - w) / 2, (side - h) / 2, w, h);
      try {
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      } catch {
        reject(new Error("That image could not be prepared."));
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("That image could not be opened."));
    };
    image.src = url;
  });
}
